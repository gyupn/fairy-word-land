# -*- coding: utf-8 -*-
"""生成离线英语音频包：单词 / Find the ... 题目 / 人物对话
用法：python tools/gen_audio.py [--force]
前置：node tools/dump-data.mjs   （从 src/layout.js 导出单词与对话到 tools/data.json）
依赖：edge-tts（微软神经网络语音，免密钥）
输出：assets/audio/{words,find,dialogues}/*.mp3 + assets/audio/manifest.json
"""
import asyncio
import io
import json
import os
import re
import sys

import edge_tts

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, 'tools', 'data.json')
OUT = os.path.join(ROOT, 'assets', 'audio')
FORCE = '--force' in sys.argv

# 单词与题目：童声 Ana（Cute），语速稍慢
WORD_VOICE = 'en-US-AnaNeural'
WORD_RATE = '-12%'
WORD_NORMAL_RATE = '-2%'
FIND_RATE = '-6%'
LETTER_RATE = '-10%'

# 对话：按人物性格分配不同音色
VOICES = {
    'teacher': ('en-US-AriaNeural', '-4%'),
    'mom': ('en-US-JennyNeural', '-5%'),
    'grandma': ('en-US-AvaNeural', '-8%'),
    'dad': ('en-US-GuyNeural', '-3%'),
    'friend': ('en-US-AnaNeural', '-5%'),
    'grandpa': ('en-US-ChristopherNeural', '-8%'),
    'doctor': ('en-US-BrianNeural', '-4%'),
    'nurse': ('en-US-JennyNeural', '-5%'),
    'baker': ('en-US-EmmaNeural', '-3%'),
    'driver': ('en-US-GuyNeural', '-3%'),
    'police officer': ('en-US-ChristopherNeural', '-5%'),
    'artist': ('en-US-AvaNeural', '-4%'),
    'postman': ('en-US-BrianNeural', '-3%'),
    'singer': ('en-US-AnaNeural', '-3%'),
    'coach': ('en-US-GuyNeural', '+0%'),
    'cook': ('en-US-BrianNeural', '-3%'),
    'brother': ('en-US-AnaNeural', '-4%'),
    'sister': ('en-US-AnaNeural', '-4%'),
    'baby': ('en-US-AnaNeural', '-6%'),
    'farmer': ('en-US-AndrewNeural', '-5%'),
    'princess': ('en-US-AriaNeural', '-4%'),
    'gardener': ('en-US-EmmaNeural', '-4%'),
    'zookeeper': ('en-US-BrianNeural', '-4%'),
    'lifeguard': ('en-US-GuyNeural', '-3%'),
    'cashier': ('en-US-EmmaNeural', '-3%'),
}
DEFAULT_VOICE = ('en-US-JennyNeural', '-4%')


def slug(word):
    return re.sub(r'[^a-z0-9]+', '-', word.lower()).strip('-')


def load_data():
    with io.open(DATA, encoding='utf-8') as f:
        return json.load(f)


def build_jobs(data):
    jobs = []
    words_map = {}
    words_normal_map = {}
    find_map = {}
    dlg_map = {}
    for w in data['words']:
        word, tts = w['word'], w['tts']
        s = slug(word)
        words_map[word] = 'words/%s.mp3' % s
        words_normal_map[word] = 'words-normal/%s.mp3' % s
        find_map[word] = 'find/%s.mp3' % s
        jobs.append(('words/%s.mp3' % s, tts, WORD_VOICE, WORD_RATE, '+0Hz'))
        jobs.append(('words-normal/%s.mp3' % s, tts, WORD_VOICE, WORD_NORMAL_RATE, '+0Hz'))
        jobs.append(('find/%s.mp3' % s, 'Find the %s.' % tts, WORD_VOICE, FIND_RATE, '+0Hz'))
    for word, lines in data['dialogues'].items():
        s = slug(word)
        voice, rate = VOICES.get(word, DEFAULT_VOICE)
        arr = []
        for i, line in enumerate(lines):
            rel = 'dialogues/%s-%d.mp3' % (s, i + 1)
            arr.append(rel)
            jobs.append((rel, line['en'], voice, rate, '+0Hz'))
        dlg_map[word] = arr
    # 26 个字母（拼读用）
    letters_map = {}
    for code in range(ord('a'), ord('z') + 1):
        ch = chr(code)
        letters_map[ch] = 'letters/%s.mp3' % ch
        jobs.append(('letters/%s.mp3' % ch, ch.upper(), WORD_VOICE, LETTER_RATE, '+0Hz'))
    # 人物一问一答：问题用人物音色，宝宝的回答用童声，人物回应用人物音色
    quiz_map = {}
    for word, quiz in (data.get('quizzes') or {}).items():
        s = slug(word)
        voice, rate = VOICES.get(word, DEFAULT_VOICE)
        q_rel = 'quiz/%s-q.mp3' % s
        jobs.append((q_rel, quiz['q']['en'], voice, rate, '+0Hz'))
        opts = []
        for i, opt in enumerate(quiz['options']):
            a_rel = 'quiz/%s-o%d.mp3' % (s, i + 1)
            r_rel = 'quiz/%s-r%d.mp3' % (s, i + 1)
            jobs.append((a_rel, opt['en'], WORD_VOICE, '-6%', '+0Hz'))
            jobs.append((r_rel, opt['reply']['en'], voice, rate, '+0Hz'))
            opts.append({'a': a_rel, 'r': r_rel})
        quiz_map[word] = {'q': q_rel, 'options': opts}
    manifest = {
        'version': 4,
        'words': words_map,
        'wordsNormal': words_normal_map,
        'find': find_map,
        'dialogues': dlg_map,
        'letters': letters_map,
        'quiz': quiz_map,
        'indoorWords': data.get('interiorOnly') or [],
        'indoorByScene': data.get('indoorByScene') or {},
    }
    return jobs, manifest


async def synth_one(sem, rel, text, voice, rate, pitch):
    path = os.path.join(OUT, rel)
    if not FORCE and os.path.exists(path) and os.path.getsize(path) > 900:
        return True
    os.makedirs(os.path.dirname(path), exist_ok=True)
    async with sem:
        for attempt in range(4):
            try:
                comm = edge_tts.Communicate(text, voice, rate=rate, pitch=pitch)
                await comm.save(path)
                if os.path.exists(path) and os.path.getsize(path) > 500:
                    return True
            except Exception as e:  # noqa: BLE001
                if attempt == 3:
                    print('  [FAIL]', rel, repr(text)[:40], repr(e)[:80])
                await asyncio.sleep(0.8 * (attempt + 1))
    return False


async def main():
    data = load_data()
    jobs, manifest = build_jobs(data)
    print('jobs:', len(jobs))
    sem = asyncio.Semaphore(6)
    results = await asyncio.gather(*[synth_one(sem, *j) for j in jobs])
    ok = sum(1 for r in results if r)
    print('done: %d / %d' % (ok, len(jobs)))
    os.makedirs(OUT, exist_ok=True)
    with io.open(os.path.join(OUT, 'manifest.json'), 'w', encoding='utf-8') as f:
        json.dump(manifest, f, ensure_ascii=False, separators=(',', ':'))
    total = 0
    for base, _, files in os.walk(OUT):
        for fn in files:
            if fn.endswith('.mp3'):
                total += os.path.getsize(os.path.join(base, fn))
    print('audio size: %.2f MB' % (total / 1024 / 1024))
    if ok != len(jobs):
        sys.exit(1)


if __name__ == '__main__':
    asyncio.run(main())
