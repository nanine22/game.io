# 🌸 Animedle – Multiplayer Anime Guess Game

เกมเดาตัวละครอนิเมะแบบ Wordle สำหรับ 2 คนขึ้นไป!

---

## 📁 โครงสร้างไฟล์

```
animedle/
├── index.html   ← หน้าเกมหลัก (HTML + layout)
├── style.css    ← ธีม Dark Sakura + UI ทั้งหมด
├── data.js      ← ฐานข้อมูลตัวละคร 30 ตัว + config
└── game.js      ← Game engine + Multiplayer logic
```

---

## 🎮 วิธีเล่น

1. เปิด `index.html` ผ่าน **localhost หรือ web server** (ไม่ใช่ `file://`)
2. **Host** กรอกชื่อ → กด "สร้างห้องใหม่" → แชร์รหัสห้อง 5 ตัวให้เพื่อน
3. **เพื่อน** กรอกชื่อ + รหัสห้อง → กด "เข้าร่วมห้อง"
4. Host กด **"เริ่มเกม!"** → ทุกคนเริ่มเดาพร้อมกัน!
5. เดาตัวละครสูงสุด **8 ครั้ง** – ดูคำใบ้จากสีแต่ละช่อง
6. คนที่เดาถูกก่อนชนะ! 🏆

---

## 🎨 Legend สี

| สี | ความหมาย |
|----|-----------|
| 🟩 เขียว | ถูกต้องทุกอย่าง |
| 🟨 เหลือง | ใกล้เคียง / บางส่วนตรง |
| 🟥 แดง | ผิด |
| 🟨 เหลือง + ▲ | ปีที่ออกอากาศต้องมากกว่า |
| 🟨 เหลือง + ▼ | ปีที่ออกอากาศต้องน้อยกว่า |

---

## 🌐 ข้อจำกัด Multiplayer (BroadcastChannel)

ระบบ Multiplayer ใช้ **BroadcastChannel API** ซึ่งทำงานระหว่าง tabs/windows บน **origin เดียวกัน**

✅ ใช้ได้: เปิดหลาย tab บนเครื่องเดียวกัน (เล่นทดสอบ)  
✅ ใช้ได้: โฮสต์ขึ้น web server เดียวกัน (เช่น GitHub Pages)  
❌ ไม่รองรับ: เครื่องคนละเครื่องโดยตรงผ่าน `file://`

### อยากเล่นข้ามเครื่องจริงๆ?
ต้องเพิ่ม **WebSocket server** หรือใช้ **Firebase Realtime Database** แทน BroadcastChannel

---

## 🚀 รันผ่าน localhost

```bash
# Python
python -m http.server 8000

# Node.js
npx serve .

# VS Code: ติดตั้ง Live Server extension แล้วกด Go Live
```

จากนั้นเปิด http://localhost:8000

---

## 🌸 ตัวละครในเกม (30 ตัว)

จาก Naruto, One Piece, Dragon Ball Z, Bleach, Attack on Titan,  
Fullmetal Alchemist, Death Note, Jujutsu Kaisen, Demon Slayer,  
Re:Zero, SAO, Code Geass, Cowboy Bebop, Sailor Moon, Gintama และอื่นๆ!

---

## 🛠️ เพิ่มตัวละครใหม่

เปิด `data.js` แล้วเพิ่มใน array `ANIME_CHARACTERS`:

```js
{
  id: 31,
  name: "ชื่อตัวละคร",
  anime: "ชื่ออนิเมะ",
  gender: "Male/Female",
  origin: "ประเทศ/สถานที่",
  type: "ประเภท",
  hair: "สีผม",
  eyes: "สีตา",
  power: "พลังพิเศษ",
  firstAir: 2024,
  studio: "Studio name",
  img: "URL รูป"
}
```
