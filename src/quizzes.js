// 人物"一问一答"对话：双击人物时按概率出现，宝宝点选一个回答，人物给出回应
// 每个选项都有积极的回应，不设对错，鼓励开口
export const QUIZZES = {
  teacher: {
    q: { en: 'Can you say the word "tree"?', zh: '你能说出“tree”这个单词吗？' },
    options: [
      { en: 'Tree! T-R-E-E!', zh: 'Tree！T-R-E-E！', reply: { en: 'Wonderful! You are a super star.', zh: '太棒了！你真是个小明星。' } },
      { en: 'I can try. Tree!', zh: '我试试。Tree！', reply: { en: 'Good try! Say it with me.', zh: '很好的尝试！跟我一起说。' } },
    ],
  },
  mom: {
    q: { en: 'What would you like for breakfast?', zh: '早餐想吃点什么呀？' },
    options: [
      { en: 'Milk and bread, please.', zh: '请给我牛奶和面包。', reply: { en: 'Here you are. Yummy!', zh: '给你，真香呀！' } },
      { en: 'An apple, please.', zh: '请给我一个苹果。', reply: { en: 'Good choice! Apples are sweet.', zh: '好选择！苹果甜甜的。' } },
    ],
  },
  dad: {
    q: { en: 'Do you want to play ball?', zh: '想一起玩球吗？' },
    options: [
      { en: "Yes, let's play!", zh: '想，我们一起玩！', reply: { en: 'Great! Catch the ball!', zh: '太好了！接住球！' } },
      { en: 'No, I want to rest.', zh: '不啦，我想休息一下。', reply: { en: "Okay, let's take a little rest.", zh: '好的，那我们休息一会儿。' } },
    ],
  },
  grandma: {
    q: { en: 'Would you like a cookie?', zh: '想吃一块饼干吗？' },
    options: [
      { en: 'Yes, please!', zh: '想，谢谢奶奶！', reply: { en: 'Here you are, sweetie.', zh: '给你，小宝贝。' } },
      { en: 'No, thank you.', zh: '不用了，谢谢。', reply: { en: 'What a polite child!', zh: '真是个有礼貌的好孩子！' } },
    ],
  },
  grandpa: {
    q: { en: 'Shall I tell you a story?', zh: '爷爷给你讲个故事好吗？' },
    options: [
      { en: 'Yes, please tell me!', zh: '好呀，快讲给我听！', reply: { en: 'Once upon a time, there was a little star...', zh: '从前，有一颗小星星……' } },
      { en: 'Maybe later, grandpa.', zh: '等一会儿再讲吧，爷爷。', reply: { en: 'Sure, I will wait for you.', zh: '好呀，爷爷等着你。' } },
    ],
  },
  friend: {
    q: { en: 'Do you want to play with me?', zh: '想和我一起玩吗？' },
    options: [
      { en: "Sure! Let's go!", zh: '当然！我们走吧！', reply: { en: "Yay! Let's play together!", zh: '耶！我们一起玩吧！' } },
      { en: 'Okay, what shall we play?', zh: '好呀，我们玩什么？', reply: { en: "Let's play hide and seek!", zh: '我们玩躲猫猫吧！' } },
    ],
  },
  doctor: {
    q: { en: 'How do you feel today?', zh: '今天感觉怎么样呀？' },
    options: [
      { en: 'I feel great!', zh: '我感觉很好！', reply: { en: 'Wonderful! Keep healthy.', zh: '太好了！要保持健康哦。' } },
      { en: 'I have a tummy ache.', zh: '我肚子有点疼。', reply: { en: 'Let me take a look.', zh: '让我来看一看。' } },
    ],
  },
  nurse: {
    q: { en: 'May I check your temperature?', zh: '可以给你量一下体温吗？' },
    options: [
      { en: 'Okay, I am ready.', zh: '好的，我准备好了。', reply: { en: 'Good! You are so brave.', zh: '真棒！你真勇敢。' } },
      { en: 'Please be gentle.', zh: '请轻一点哦。', reply: { en: 'Of course. It will be quick.', zh: '当然，很快就好了。' } },
    ],
  },
  baker: {
    q: { en: 'Which bread would you like?', zh: '你想要哪种面包呀？' },
    options: [
      { en: 'A sweet cake, please.', zh: '请给我一个甜甜的蛋糕。', reply: { en: 'Here you are. It is fresh!', zh: '给你，刚刚出炉的！' } },
      { en: 'A soft bun, please.', zh: '请给我一个软软的小面包。', reply: { en: 'Good choice! Enjoy it.', zh: '好眼光！慢慢享用。' } },
    ],
  },
  driver: {
    q: { en: 'Where do you want to go?', zh: '你想去哪里呀？' },
    options: [
      { en: 'To the park, please.', zh: '请带我去公园。', reply: { en: 'Okay! Please take your seat.', zh: '好的！请坐稳哦。' } },
      { en: 'To the toy shop, please.', zh: '请带我去玩具店。', reply: { en: "All right! Let's go.", zh: '好嘞！我们出发。' } },
    ],
  },
  'police officer': {
    q: { en: 'Do you know the traffic rules?', zh: '你知道交通规则吗？' },
    options: [
      { en: 'Stop at a red light!', zh: '红灯要停下来！', reply: { en: 'Correct! Never cross on red.', zh: '答对了！红灯千万不能过马路。' } },
      { en: 'Go at a green light!', zh: '绿灯才能走！', reply: { en: 'Right! Look left and right first.', zh: '对！先左右看一看再走。' } },
    ],
  },
  artist: {
    q: { en: 'What color do you like?', zh: '你喜欢什么颜色？' },
    options: [
      { en: 'I like blue.', zh: '我喜欢蓝色。', reply: { en: 'Blue is like the sky. Beautiful!', zh: '蓝色像天空一样，真美！' } },
      { en: 'I like red.', zh: '我喜欢红色。', reply: { en: 'Red is like the sun. Lovely!', zh: '红色像太阳一样，真好看！' } },
    ],
  },
  postman: {
    q: { en: 'Who is this letter for?', zh: '这封信是给谁的呀？' },
    options: [
      { en: 'It is for my mom.', zh: '是给我妈妈的。', reply: { en: 'Great! I will deliver it.', zh: '好的！我这就送去。' } },
      { en: 'It is for my friend.', zh: '是给我朋友的。', reply: { en: 'Lovely! Your friend will be happy.', zh: '真好！你的朋友一定会很开心。' } },
    ],
  },
  singer: {
    q: { en: 'What song shall we sing?', zh: '我们唱什么歌呀？' },
    options: [
      { en: 'A song about stars!', zh: '唱一首星星的歌！', reply: { en: 'Twinkle, twinkle, little star...', zh: '一闪一闪亮晶晶……' } },
      { en: 'A song about animals!', zh: '唱一首动物的歌！', reply: { en: 'Old MacDonald had a farm...', zh: '老麦克唐纳有个农场……' } },
    ],
  },
  coach: {
    q: { en: 'Are you ready to run?', zh: '准备好跑步了吗？' },
    options: [
      { en: "Yes! Let's run fast!", zh: '准备好了！我们快跑吧！', reply: { en: 'One, two, three, go!', zh: '一、二、三，跑！' } },
      { en: "Let's stretch first.", zh: '我们先拉伸一下吧。', reply: { en: 'Good idea! Stretch your arms.', zh: '好主意！先伸展手臂。' } },
    ],
  },
  cook: {
    q: { en: 'What would you like to eat?', zh: '你想吃点什么？' },
    options: [
      { en: 'Noodles, please.', zh: '请给我面条。', reply: { en: 'Yummy noodles are coming!', zh: '香喷喷的面条来啦！' } },
      { en: 'Rice and soup, please.', zh: '请给我米饭和汤。', reply: { en: 'A warm meal for you!', zh: '给你一份热乎乎的饭菜！' } },
    ],
  },
  brother: {
    q: { en: 'Want to play on the slide?', zh: '想玩滑梯吗？' },
    options: [
      { en: "Yes! Let's race!", zh: '想！我们比赛吧！', reply: { en: 'Ready, set, go!', zh: '各就各位，预备，跑！' } },
      { en: "Let's play on the swing.", zh: '我们去荡秋千吧。', reply: { en: 'Okay! Push me higher!', zh: '好呀！把我推得高高的！' } },
    ],
  },
  sister: {
    q: { en: 'Can you count with me?', zh: '能和我一起数数吗？' },
    options: [
      { en: 'One, two, three!', zh: '一、二、三！', reply: { en: 'You can count so well!', zh: '你数得真好！' } },
      { en: "Let's count to ten!", zh: '我们数到十吧！', reply: { en: 'One, two, three, four, five...', zh: '一、二、三、四、五……' } },
    ],
  },
  baby: {
    q: { en: 'Do you want to play peekaboo?', zh: '想玩躲猫猫吗？' },
    options: [
      { en: 'Peekaboo! I see you!', zh: '躲猫猫！我看到你啦！', reply: { en: 'Giggle! Again, again!', zh: '咯咯！再来一次，再来一次！' } },
      { en: "Let's play with the ball.", zh: '我们玩球吧。', reply: { en: 'Ball! Ball! Roll, roll, roll!', zh: '球！球！滚呀滚！' } },
    ],
  },
  farmer: {
    q: { en: 'Which animal do you like best?', zh: '你最喜欢哪只动物呀？' },
    options: [
      { en: 'I like the little sheep.', zh: '我喜欢小绵羊。', reply: { en: 'Baa! The sheep says hello.', zh: '咩！小绵羊在跟你打招呼呢。' } },
      { en: 'I like the big cow.', zh: '我喜欢大奶牛。', reply: { en: 'Moo! The cow gives us milk.', zh: '哞！奶牛给我们牛奶喝。' } },
    ],
  },
  princess: {
    q: { en: 'Will you come to my castle party?', zh: '你愿意来我的城堡派对吗？' },
    options: [
      { en: 'Yes! I love parties!', zh: '愿意！我最喜欢派对啦！', reply: { en: 'Wonderful! Let us dance together.', zh: '太棒了！我们一起跳舞吧。' } },
      { en: 'Yes, may I wear a crown?', zh: '愿意，我可以戴王冠吗？', reply: { en: 'Of course! You look like a little prince.', zh: '当然可以！你看起来像个小王子。' } },
    ],
  },
  gardener: {
    q: { en: 'Which fruit would you like to pick?', zh: '你想摘哪种水果呀？' },
    options: [
      { en: 'A sweet peach, please.', zh: '请给我一个甜甜的桃子。', reply: { en: 'Here you are! It is fresh and juicy.', zh: '给你！又新鲜又多汁。' } },
      { en: 'A yellow pear, please.', zh: '请给我一个黄黄的梨。', reply: { en: 'Good choice! Pears are yummy.', zh: '好选择！梨子真好吃。' } },
    ],
  },
  zookeeper: {
    q: { en: 'Which animal do you want to see first?', zh: '你想先看哪只动物呀？' },
    options: [
      { en: 'The tall giraffe, please!', zh: '我想看高高的长颈鹿！', reply: { en: 'Look up! The giraffe is eating leaves.', zh: '抬头看！长颈鹿正在吃树叶呢。' } },
      { en: 'The cute penguin, please!', zh: '我想看可爱的企鹅！', reply: { en: 'Look! The penguin is waddling.', zh: '看！小企鹅一摇一摆地走路呢。' } },
    ],
  },
  lifeguard: {
    q: { en: 'What do you want to do at the beach?', zh: '你想在沙滩上做什么呀？' },
    options: [
      { en: 'I want to build a sandcastle.', zh: '我想堆一个沙堡。', reply: { en: 'Great! Do not forget your spade.', zh: '太好了！别忘了带小铲子哦。' } },
      { en: 'I want to find some shells.', zh: '我想找一些贝壳。', reply: { en: 'Lovely! Look along the sand.', zh: '真好！沿着沙滩找一找吧。' } },
    ],
  },
  cashier: {
    q: { en: 'Hello! What would you like to buy today?', zh: '你好！今天想买点什么呀？' },
    options: [
      { en: 'I would like some candy, please.', zh: '我想买一些糖果。', reply: { en: 'Here you are! Sweet and yummy.', zh: '给你！又甜又好吃。' } },
      { en: 'I would like a lollipop, please.', zh: '我想买一根棒棒糖。', reply: { en: 'Here you are! A big pink lollipop.', zh: '给你！一根大大的粉色棒棒糖。' } },
    ],
  },
};
