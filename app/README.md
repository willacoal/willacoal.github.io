# 一点光 · 每日陪伴

这是首页上的一张小卡片：Coal 跟你打招呼、听你的心情，并在森林里点亮一盏灯。打开 https://willacoal.github.io/app/ 就能用。不需要安装软件，也不用打包。

最上面的横幅是 `assets/home-header.webp`（打不开时用旁边的 `home-header.jpg`）。画的左边是留白，标题就放在那里。Willa 和 Coal 在右边。真正的夜森林在下面的 **我的森林** 里。

## 改 Coal 说的话

打开 `data.js`。只改引号里面的字，逗号和引号留着。

中文和英文按顺序对应：第 1 句中文就是第 1 句英文。改完保存，刷新网页。

- `greetings`：问候。`morning` 是早上 5:00–11:59，`afternoon` 是 12:00–17:59，`night` 是 18:00–次日 4:59。同一天、同一个时段，句子不会变。
- `moods`：五个心情，每种有好几句回应，点下去会随机说一句。
- `pet`：摸 Coal 时的反应。
- `already`：今天的灯已经点过之后，Coal 说的话。
- `ui`：按钮、标题这类界面文字。

## 换成你的画

把文件放进下面这些位置，**名字要一模一样**。放好后刷新。如果还是旧图，再强制刷新一次。

还没放文件时，页面用自己画的小猫和灯，这是正常的。开发者工具里如果提示找不到图片，可以忽略。

| 文件 | 什么时候出现 |
| --- | --- |
| `assets/characters/coal-happy.png` | 开心。坐着笑，红围巾 |
| `assets/characters/coal-hello.png` | 打招呼。挥爪子，金色围巾 |
| `assets/characters/coal-comfort.png` | 安慰。抬起爪子，绿色围巾 |
| `assets/characters/coal-sleep.png` | 睡觉。横着蜷着，蓝色围巾。比另外四张更宽 |
| `assets/characters/coal-curious.png` | 好奇。仰头，紫色围巾 |
| `assets/map/forest-map.jpg` | 我的森林整张地图（1080×3240）。下面是小屋，往上是小路、桥，顶上是月亮和大树 |
| `assets/map/lantern-off.png` | 还没点亮的灯（透明背景，256×256，和亮着的那张对齐） |
| `assets/map/lantern-on.png` | 已经点亮的灯 |
| `assets/map/lantern-spots.json` | 32 个灯的位置，从下往上就是点亮的顺序。一般不用改 |
| `assets/characters/willa-lantern.png` | Willa 提着灯走在路上。点亮今天这一盏时，她会出现一下 |
| `assets/rewards/forest-complete.jpg` | 点亮第 32 盏后、礼物页之前的整幅画面：Willa 和 Coal 望着亮起来的许愿树。竖图 1080×1920。打开礼物时才加载 |
| `assets/rewards/wallpaper-1.jpg` | 限定壁纸之一：Willa 和 Coal 走上灯梯。竖图 1080×1920 |
| `assets/rewards/wallpaper-2.jpg` | 限定壁纸之二：Willa 和 Coal 坐在许愿树下。竖图 1080×1920 |
| `assets/rewards/gift-letter.png` | 礼物页上的信封。透明背景 PNG，建议 512×512 |
| `assets/rewards/golden-leaf.png` | 金色许愿叶（带丝带和星星）。透明背景 PNG，建议 512×512。小徽章也用这张 |

小猫、灯和 Willa 最好是透明背景的 PNG。地图用现成的 `forest-map.jpg` 就好。

喵声是 `assets/sfx/meow.wav`，可以换成你自己的短声音。卡片右上角的喇叭默认是关的。

## 一天最多三盏灯

选一个心情，是今天的打卡。一张小光会飞进森林，地图滚到下一盏灯，Willa 站到旁边，这盏灯亮起来，然后她再轻轻走开。这一下每天只算一盏。点亮之后，五个心情按钮还在，再点只换 Coal 的样子和那句话，不再点灯。上次选的心情会记着。

同一天里，做完一次专注，或者第一次记下今天的心情，也会各点亮一盏。一天最多三盏，所以 32 盏大概要十一天。屏幕上会说「点亮了第 N 盏灯」。满了三盏，事情还可以做，只是不再点灯，直到当地时间的午夜。点亮第 32 盏时，礼物还是原来的那一次。

打开页面时，地图停在最下面的小屋。往上滑，就是往森林深处走。

地图上一共 32 盏灯。点亮最后一盏（大树旁边）时，树会更亮，先出现一幅「树下的 Willa 和 Coal」，再打开礼物页：信封、限定插画、许愿叶。三样都看过之后才能关掉。这个礼物只会给一次。之后数字还会继续加，地图就保持全部点亮，树也还亮着。点标题或森林旁边的小叶子，可以再打开礼物页。

## 专注、心情、日历

陪伴卡片上有「专注」和「记录心情」。文字在 `data.js` 的 `ui` 里。

专注可以选 15、25、45 分钟，也可以自己填 1 到 180。Coal 坐在计时旁边，轻轻呼吸。可以暂停，也可以放弃。时间从按下开始的那一刻算，切到别的应用再回来，剩下的时间仍然是对的。做完会轻轻响一声，手机支持的话会振一下。Coal 请你伸懒腰、喝水，或者看看远处，也可以休息 5 分钟。这些提醒只在这个页面开着的时候发生。如果允许了浏览器通知，页面开着时也会弹出一条。

记录心情用的是 Coal 的五种颜色。可以写一句，也可以不写。下面是一个月，有记录的日子是那种颜色，点开能看见那一句。每天第一次记下，会点亮一盏灯。

「加到手机日历」会下载 `coal-daily.ics`。默认晚上 9 点，可以改时间。标题是「Coal 在等你 · 点亮今天的灯」，每天重复，里面有这个页面的网址。iPhone 和 Android 的日历都能打开。这个提醒不依赖页面开着。

演示：`?demo=fast` 把专注变成 10 秒，不改灯的数量。`?demo=1` 和 `?demo=full` 跟以前一样，另外会清掉今天已经点过的三盏计数，方便再看。心情日记不会被清掉。

## 改最后的礼物

Coal 的五种心情在 `content/coal-moods.json`。每种三句中文、三句英文，改引号里的字就好。文件顶上写着这是草稿。图画是 `assets/characters/coal-happy.png`、`coal-hello.png`、`coal-comfort.png`、`coal-sleep.png`、`coal-curious.png`。

信在 `content/forest-reward.json`。`letter` 下面有中文和英文，改引号里的字就好。文件顶上写着这是草稿。`draftMark` 是信纸上那一行「草稿」，依改完信之后可以把它改成空的。礼物页上的标题和说明也在这个文件的 `screen` 里。

图画换成同名文件，放好后刷新：

- `assets/rewards/forest-complete.jpg`：竖图，1080×1920
- `assets/rewards/wallpaper-1.jpg` 和 `wallpaper-2.jpg`：两张限定壁纸，竖图 1080×1920。打开礼物后可以左右选一张当作「我的壁纸」，另一张也还能看。选中的那张会显示在礼物小图上，之后还能改。
- `assets/rewards/gift-letter.png`：透明 PNG，512×512
- `assets/rewards/golden-leaf.png`：透明 PNG，512×512

名字不要改。

## 加 2027 日历

首页英雄图和陪伴卡片之间，有一张「2027 日历 · 送给你的礼物」。点进去是 `calendar.html`。文字在 `content/calendar.json`。

发给别人看英文版，用这个短链接：`https://willacoal.github.io/calendar/` 。它会打开日历，并把语言记成英文。地址后面也可以自己加 `?lang=en` 或 `?lang=zh`。

全年有两张画，都在 `assets/calendar/`：

| 文件 | 用途 |
| --- | --- |
| `willa-coal-calendar-2027.jpg` | 手机竖图，1500×2666。下载的文件 |
| `calendar-2027-preview.jpg` | 手机预览，宽 720 |
| `willa-coal-calendar-2027-desktop.jpg` | 电脑横图，1500×1000。下载的文件 |
| `calendar-2027-desktop-preview.jpg` | 电脑预览，960×640 |

窄屏幕先显示手机那张，宽屏幕（大约 900 像素以上）先显示电脑那张。页面上可以切换。点预览会打开大图；按钮「Download · 免费下载」下载当前选中的那张。

以后每个月可以再加一页，带一句说明。打开 `content/calendar.json`，在 `months` 里加一项。月份用 `2027-01` 这种写法。页面会按月份从新到旧排。一个月可以只有手机、只有电脑，或两张都有。

```json
{
  "month": "2027-01",
  "note": { "zh": "这一月想说的话。", "en": "A note for this month." },
  "phone": {
    "image": "assets/calendar/calendar-2027-01.jpg",
    "preview": "assets/calendar/calendar-2027-01-preview.jpg",
    "filename": "calendar-2027-01.jpg"
  },
  "desktop": {
    "image": "assets/calendar/calendar-2027-01-desktop.jpg",
    "preview": "assets/calendar/calendar-2027-01-desktop-preview.jpg",
    "filename": "calendar-2027-01-desktop.jpg"
  }
}
```

图画尺寸：

- 手机大图 `calendar-2027-01.jpg`：1500×2666，或 1080×1920
- 手机预览 `calendar-2027-01-preview.jpg`：宽 720
- 电脑大图 `calendar-2027-01-desktop.jpg`：1500×1000
- 电脑预览 `calendar-2027-01-desktop-preview.jpg`：960×640

`note` 可以不写。只放手机或只放电脑时，把另一边整段删掉。改完保存，刷新。

灯的数量、上次点灯的日期、心情记录，都只留在这台手机的浏览器里。没有账号，也不会上传。

## 再看一遍流程

- 在标题 **Willa & Coal** 上按住大约一秒。
- 或者打开 `https://willacoal.github.io/app/?demo=1`。

长按标题，或者打开 `https://willacoal.github.io/app/?demo=1`，都会回到「已经亮了四盏灯，今天还可以再点一盏」。地址里带着 `demo=1` 时，每次刷新都会回到这四盏。

要看点亮最后一盏的礼物，打开 `https://willacoal.github.io/app/?demo=full`。它会停在 31 盏，今天再点一盏就是第 32 盏。这两种演示都会清掉已经收下的礼物，也会清掉今天的三盏计数，方便再看一遍。看完把地址后面的 `?demo=…` 删掉，之后的记录就会留下来。只想把专注缩短到 10 秒，用 `?demo=fast`。
