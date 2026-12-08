# 一点光 · 每日陪伴

这是首页上的一张小卡片原型：Coal 跟你打招呼、听你的心情，并点亮一盏灯。打开 https://willacoal.github.io/app/ 就能用。不需要安装软件，也不用打包。

上面的小森林是占位。真正可以点的，是下面那张 **A Little Light · 每日陪伴**。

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
| `assets/coal/coal-hello.png` | 平常坐着。下午好，夜里还没点灯 |
| `assets/coal/coal-curious.png` | 早晨问候、心情「开心」，白天点亮后玩耍 |
| `assets/coal/coal-happy.png` | 心情「很开心」 |
| `assets/coal/coal-comfort.png` | 心情「难过」 |
| `assets/coal/coal-sleep.png` | 心情「累了」；夜里点亮灯之后睡觉 |
| `assets/mood/mood-1.png` | 很开心 |
| `assets/mood/mood-2.png` | 开心 |
| `assets/mood/mood-3.png` | 平静 |
| `assets/mood/mood-4.png` | 累了 |
| `assets/mood/mood-5.png` | 难过 |
| `assets/map/lantern-off.png` | 还没点亮的灯 |
| `assets/map/lantern-on.png` | 已经点亮的灯 |

小猫和灯最好是透明背景的 PNG，方形即可。心情小图也是方形小图。

喵声是 `assets/sfx/meow.wav`，可以换成你自己的短声音。卡片右上角的喇叭默认是关的。

## 一天一盏灯

选一个心情之后，森林里会多亮一盏灯。同一天不能再点第二盏。过了当地时间的午夜，可以再点。

灯的数量、上次点灯的日期、心情记录，都只留在这台手机的浏览器里。没有账号，也不会上传。

## 再看一遍流程

- 在标题 **Willa & Coal** 上按住大约一秒，记录会清空。
- 或者打开 `https://willacoal.github.io/app/?demo=1`。地址里带着 `demo=1` 时，每次刷新都会清空，方便反复看。看完把 `?demo=1` 删掉，之后的记录就会留下来。
