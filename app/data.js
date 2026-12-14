/* Willa & Coal — A Little Light · 每日陪伴
   依：改引号里的字就好。中文和英文按顺序对应（第 1 句对第 1 句）。
   保存后刷新网页。换画不用改这个文件，把同名图片放进 assets/ 即可。
   路径都相对于 app/index.html，不要在前面加 / 或 app/。
*/
window.WC_DATA = {
  title: "Willa & Coal",
  cardName: "A Little Light · 每日陪伴",

  /* 图画槽。文件不存在时，页面用内置的小猫和灯。 */
  art: {
    coal: {
      hello: "assets/coal/coal-hello.png",
      happy: "assets/coal/coal-happy.png",
      comfort: "assets/coal/coal-comfort.png",
      sleep: "assets/coal/coal-sleep.png",
      curious: "assets/coal/coal-curious.png"
    },
    moods: [
      "assets/mood/mood-1.png",
      "assets/mood/mood-2.png",
      "assets/mood/mood-3.png",
      "assets/mood/mood-4.png",
      "assets/mood/mood-5.png"
    ],
    lanternOff: "assets/map/lantern-off.png",
    lanternOn: "assets/map/lantern-on.png",
    forestMap: "assets/map/forest-map.jpg",
    spots: "assets/map/lantern-spots.json",
    willa: "assets/characters/willa-lantern.png",
    reward: "content/forest-reward.json",
    coalMoods: "content/coal-moods.json",
    meow: "assets/sfx/meow.wav"
  },

  ui: {
    zh: {
      tagline: "每个故事，都从一点光开始。",
      langToggle: "EN",
      langToggleAria: "切换到英文",
      periodMorning: "早晨",
      periodAfternoon: "午后",
      periodNight: "夜里",
      forest: "我的森林",
      litCount: "已点亮 {n} 盏",
      moodsAria: "今天的心情",
      coalAria: "摸摸 Coal",
      unmute: "打开喵声",
      mute: "关闭喵声",
      todayMood: "今天 · {mood}",
      resetToast: "已重置。先亮了四盏灯，今天还可以再点一盏。",
      resetToastFull: "已停在第 31 盏。再点亮今天这一盏，就能看到树。",
      mapAlt: "夜里的森林小路，从小屋通向发光的大树",
      willaAlt: "Willa 提着灯，走在小路上",
      calendar: "2027 日历 · 送给你的礼物",
      focus: "专注",
      moodLog: "记录心情",
      dayLights: "今天 {n} / 3",
      focusTitle: "专注",
      focusLead: "Coal 坐在旁边。做完一件小事，就点亮一盏灯。",
      min15: "15 分钟",
      min25: "25 分钟",
      min45: "45 分钟",
      custom: "自定义",
      customUnit: "分钟",
      start: "开始",
      focusing: "专注中",
      paused: "暂停了",
      pause: "暂停",
      resume: "继续",
      giveUp: "放弃",
      giveUpToast: "没关系。灯可以下次再亮。",
      fastHint: "演示：这次专注只有 10 秒。",
      customInvalid: "填 1 到 180 分钟。",
      restTitle: "休息一下",
      restLines: ["伸个懒腰吧。", "喝口水。我看着你。", "看看远处。眼睛也要休息。"],
      restOffer: "休息 5 分钟",
      restSkip: "结束休息",
      restDone: "休息好了。慢慢回来。",
      backForest: "回到森林",
      honest: "休息提醒只在这个页面开着的时候响。每天的那一声，请加到手机日历。",
      notify: "允许页面打开时提醒",
      notifyOn: "已允许页面打开时提醒",
      notifyDenied: "浏览器没有允许提醒",
      litToast: "点亮了第 {n} 盏灯",
      capToast: "今天的三盏灯都亮了。",
      savedToast: "记下了。",
      pickMood: "先选一个心情。",
      moodTitle: "心情记录",
      moodLead: "选一个心情，也可以写一句。",
      noteLabel: "今天的一句",
      moodPlaceholder: "一句就好…",
      moodSave: "记下今天",
      moodEmpty: "这一天还没有记录。",
      weekdays: ["一", "二", "三", "四", "五", "六", "日"],
      close: "关闭",
      prevMonth: "上个月",
      nextMonth: "下个月",
      remindLabel: "每天提醒",
      remindBtn: "加到手机日历",
      remindNote: "手机会在你选的时间响。这个页面关掉也没关系。",
      remindTimeAria: "每天提醒的时间",
      icsTitle: "Coal 在等你 · 点亮今天的灯",
      icsBody: "Coal 在等你。打开一点光，点亮今天的灯。",
      icsToast: "已下载。打开它，加到日历里。"
    },
    en: {
      tagline: "Every story begins with a little light.",
      langToggle: "中",
      langToggleAria: "Switch to Chinese",
      periodMorning: "Morning",
      periodAfternoon: "Afternoon",
      periodNight: "Night",
      forest: "My Forest",
      litCount: "{n} lit",
      moodsAria: "Today's mood",
      coalAria: "Pet Coal",
      unmute: "Unmute meow",
      mute: "Mute meow",
      todayMood: "Today · {mood}",
      resetToast: "Reset. Four lanterns are lit, and you can still light today's.",
      resetToastFull: "Stopped at 31 lanterns. Light today's to see the tree.",
      mapAlt: "A night forest path from the cottage up to the glowing tree",
      willaAlt: "Willa walking the path with her lantern",
      calendar: "2027 Calendar · A Gift for You",
      focus: "Focus",
      moodLog: "Mood",
      dayLights: "Today {n} / 3",
      focusTitle: "Focus",
      focusLead: "Coal sits with you. Finish one small thing, and a lantern lights.",
      min15: "15 min",
      min25: "25 min",
      min45: "45 min",
      custom: "Custom",
      customUnit: "min",
      start: "Start",
      focusing: "Focusing",
      paused: "Paused",
      pause: "Pause",
      resume: "Resume",
      giveUp: "Give up",
      giveUpToast: "That's all right. The lantern can wait.",
      fastHint: "Demo: this focus is only 10 seconds.",
      customInvalid: "Enter 1 to 180 minutes.",
      restTitle: "Rest a little",
      restLines: ["Stretch a little.", "Drink some water. I'll watch.", "Look far away. Your eyes can rest too."],
      restOffer: "Rest 5 minutes",
      restSkip: "End rest",
      restDone: "Rest is over. Come back slowly.",
      backForest: "Back to the forest",
      honest: "Rest reminders only sound while this page is open. For a daily nudge, add it to your phone calendar.",
      notify: "Allow reminders while this page is open",
      notifyOn: "Reminders allowed while this page is open",
      notifyDenied: "The browser blocked reminders",
      litToast: "Lantern {n} is lit",
      capToast: "Today's three lanterns are lit.",
      savedToast: "Saved.",
      pickMood: "Pick a mood first.",
      moodTitle: "Mood log",
      moodLead: "Pick a mood. A sentence is optional.",
      noteLabel: "One sentence",
      moodPlaceholder: "One sentence is enough…",
      moodSave: "Save today",
      moodEmpty: "Nothing written this day.",
      weekdays: ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"],
      close: "Close",
      prevMonth: "Previous month",
      nextMonth: "Next month",
      remindLabel: "Daily reminder",
      remindBtn: "Add to phone calendar",
      remindNote: "Your phone rings at the time you pick, even if this page is closed.",
      remindTimeAria: "Daily reminder time",
      icsTitle: "Coal is waiting · light today's lantern",
      icsBody: "Coal is waiting. Open A Little Light and light today's lantern.",
      icsToast: "Downloaded. Open it to add the event."
    }
  },

  /* 同一天、同一个时段，会固定显示其中一句。 */
  greetings: {
    morning: {
      zh: [
        "早安。灯还没全亮，可我已经看见你了。",
        "慢慢醒就好。我在窗边。",
        "早晨的光软软的。你来了，我就睁开眼。",
        "新的一天，从很小的一步开始就够了。",
        "不必急着出门。先跟我打个招呼。",
        "你的脚步声我认得。早安。",
        "阳光落在爪子上，暖的。分你一点。",
        "今天的路还短。短一点，也很好走。",
        "我把最安静的角落留给你了。",
        "醒了就好。别的事，可以等一等。"
      ],
      en: [
        "Good morning. The lamps aren't all lit yet, but I already see you.",
        "Wake up slowly. I'm by the window.",
        "Morning light is soft. When you arrive, I open my eyes.",
        "A new day can start with one very small step.",
        "No need to rush out. Say hello first.",
        "I know your footsteps. Good morning.",
        "Sunlight is warm on my paws. Here's a little for you.",
        "Today's path is still short. Short paths are good to walk.",
        "I saved you the quietest corner.",
        "You're awake. That's enough. The rest can wait."
      ]
    },
    afternoon: {
      zh: [
        "中午的影子短短的。要不要坐一会儿？",
        "如果累了，不必撑到晚上。现在也可以歇。",
        "我在晒太阳。路过也好，留下来也好。",
        "下午的风很轻，轻得像猫走路。",
        "喝口水吧。我不会煮茶，可我会看着你喝完。",
        "今天已经走了一半。这一半，算数。",
        "想做一件小小的事，就做一件。剩下的明天再说。",
        "我把尾巴卷好，腾出一块地方给你。",
        "窗外有鸟。我们听一会儿，也算陪伴。",
        "你来了。下午可以只有阳光。"
      ],
      en: [
        "The noon shadows are short. Want to sit for a bit?",
        "If you're tired, you don't have to last until night. You can rest now.",
        "I'm in the sun. Passing by is fine. Staying is fine too.",
        "The afternoon wind is light — light as a cat walking.",
        "Drink some water. I can't make tea, but I'll watch until you finish.",
        "Half the day is already walked. That half counts.",
        "If you want to do one small thing, do one. Leave the rest for tomorrow.",
        "I curled my tail and made a little room for you.",
        "There's a bird outside. Listening together counts as company.",
        "You're here. An afternoon can be just sunlight."
      ]
    },
    night: {
      zh: [
        "夜深了也没关系。灯还在。",
        "今天到这里就很好。剩下的，交给星星。",
        "我把眼睛眯起来，可没有睡。你在，我就醒着一点。",
        "如果今天有点难，把难的留在门口。屋里只有暖的。",
        "灯芯很小。小的光，也够照见身边。",
        "月亮不催人。我也不催。",
        "想说的话，不用说完。我听得见停顿。",
        "被子是太阳晒过的味道。今晚可以放心。",
        "星星一颗一颗亮了。你的灯，也可以慢慢来。",
        "晚安之前，让我先看看你。"
      ],
      en: [
        "It's late, and that's all right. The light is still here.",
        "Today can end here. Leave the rest to the stars.",
        "My eyes are half-closed, but I'm not asleep. If you're here, I stay a little awake.",
        "If today was hard, leave the hard part at the door. Inside, it's only warm.",
        "The wick is small. A small light is enough to see who's beside you.",
        "The moon doesn't rush anyone. Neither do I.",
        "You don't have to finish the sentence. I can hear the pause.",
        "The blanket smells like sun. Tonight you can rest.",
        "The stars are coming on, one by one. Your lantern can be slow too.",
        "Before good night, let me look at you."
      ]
    }
  },

  /* pose 对应 assets/coal/ 里的文件名。replies 每次随机一句。 */
  moods: [
    {
      id: "joyful",
      pose: "happy",
      art: "assets/mood/mood-1.png",
      label: { zh: "很开心", en: "Joyful" },
      replies: {
        zh: [
          "你的高兴，我的尾巴先知道了。",
          "太好了。今天的光刚刚好。",
          "那就多高兴一会儿。我陪着。",
          "这么亮的心情，连灯都要羡慕。"
        ],
        en: [
          "My tail heard your happiness first.",
          "That's wonderful. Today's light is just right.",
          "Then stay glad a little longer. I'm here.",
          "A feeling this bright — even the lanterns would be jealous."
        ]
      }
    },
    {
      id: "happy",
      pose: "curious",
      art: "assets/mood/mood-2.png",
      label: { zh: "开心", en: "Happy" },
      replies: {
        zh: [
          "嗯，挺好的一天。我也这么觉得。",
          "开心就够了。不必更大。",
          "我歪着头看你。你看起来亮亮的。",
          "那我们把这份开心，放进灯里。"
        ],
        en: [
          "Mm, a good day. I think so too.",
          "Happy is enough. It doesn't have to be bigger.",
          "I'll tilt my head. You look bright.",
          "Then let's put this gladness into the lantern."
        ]
      }
    },
    {
      id: "calm",
      pose: "hello",
      art: "assets/mood/mood-3.png",
      label: { zh: "平静", en: "Calm" },
      replies: {
        zh: [
          "平静也是完整的一天。",
          "我就坐在这儿。不说话也很好。",
          "这样刚刚好。风也是轻轻的。",
          "心安的时候，灯也安。"
        ],
        en: [
          "A calm day is a whole day.",
          "I'll just sit here. Quiet is fine.",
          "This is just right. The wind is gentle too.",
          "When your heart is quiet, the lantern is quiet."
        ]
      }
    },
    {
      id: "tired",
      pose: "sleep",
      art: "assets/mood/mood-4.png",
      label: { zh: "累了", en: "Tired" },
      replies: {
        zh: [
          "那我们今天慢慢来。",
          "累了就靠一靠。路可以短一点。",
          "眼睛闭上一会儿也行。我守着。",
          "什么都不必做完。今天到这里，可以。"
        ],
        en: [
          "Then we'll go slowly today.",
          "If you're tired, lean here. The path can be shorter.",
          "You can close your eyes for a bit. I'll keep watch.",
          "Nothing has to be finished. Today can stop here."
        ]
      }
    },
    {
      id: "sad",
      pose: "comfort",
      art: "assets/mood/mood-5.png",
      label: { zh: "难过", en: "Sad" },
      replies: {
        zh: [
          "难过可以放在这里。我不催你。",
          "我靠近一点。只是靠近。",
          "想哭就哭。我的爪子轻轻搭着。",
          "你不用变好给我看。我留在这儿。"
        ],
        en: [
          "Sadness can sit here. I won't rush you.",
          "I'll come a little closer. Only closer.",
          "Cry if you need to. My paw will rest lightly.",
          "You don't have to look better for me. I'll stay."
        ]
      }
    }
  ],

  /* kind：squint 眯眼，tail 甩尾巴，meow 叫一声。 */
  pet: {
    zh: [
      { kind: "squint", text: "眯一下。收到了。" },
      { kind: "squint", text: "喵。" },
      { kind: "tail", text: "尾巴说：还要。" },
      { kind: "tail", text: "嘿嘿。" },
      { kind: "meow", text: "喵。" },
      { kind: "meow", text: "咕噜…" },
      { kind: "squint", text: "好痒。可是喜欢。" },
      { kind: "tail", text: "我在。" }
    ],
    en: [
      { kind: "squint", text: "Squint. I got it." },
      { kind: "squint", text: "Mew." },
      { kind: "tail", text: "Tail says: again." },
      { kind: "tail", text: "Heh." },
      { kind: "meow", text: "Meow." },
      { kind: "meow", text: "Purr…" },
      { kind: "squint", text: "Tickles. But I like it." },
      { kind: "tail", text: "I'm here." }
    ]
  },

  already: {
    zh: [
      "今天的小灯已经亮了。我就在这儿。",
      "灯亮着。你可以什么都不做。",
      "今天的光够用了。剩下的时间，属于休息。",
      "我守着这盏灯。你回来的时候，它还在。"
    ],
    en: [
      "Today's little lantern is lit. I'm right here.",
      "The light is on. You don't have to do anything.",
      "There's enough light for today. The rest of the time is for rest.",
      "I'm watching this lantern. It will still be here when you come back."
    ]
  }
};
