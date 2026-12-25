# Teacher Athens the Panda World
เกมตอบคำถามสดในห้องเรียน เว็บจริง: https://panda-world-quest.netlify.app (Netlify project `panda-world-quest`, site id `d27bb98a-9a51-4c0b-98a1-67faccc16297`)
ผู้ใช้เป็นครูภาษาอังกฤษ ตอบและเขียนข้อความในเกมเป็นภาษาไทย

## โครงสร้าง
- `netlify/server/index.mjs` HTTP API และ WebSocket (Netlify Server ต้องใช้ Node 24 ขึ้นไป)
- `lib/game.mjs` โหมดปาร์ตี้ปราบบอส, `lib/roam.mjs` โหมดโลกเปิด (สืบทอดจาก Room), `lib/powers.mjs` พลังครู (หยุดเวลา บอส ภารกิจพูด) และร้านค้า, `lib/shop.mjs` สินค้า ประโยคสั่งซื้อ และหัวข้อพูด, `lib/quiz.mjs` ตรวจชุดคำถาม, `lib/auth.mjs` รหัสผ่านครู, `lib/store.mjs` Netlify Blobs
- `public/` หน้าเว็บ ไม่มีขั้นตอน build: `play.js` + `roam-play.js` นักเรียน, `host.js` ครู, `hold-ui.js` หน้าจอพลังครู, `fx.js` เอฟเฟกต์ทั้งจอ (เคารพ prefers-reduced-motion), `world.js` วาดแมพ, `parse.js` นำเข้าคำถามและส่งออก CSV
- `dev/` เครื่องมือทดสอบ ไม่ขึ้นเว็บ

## คำสั่ง
- `npm install` แล้ว `node dev/serve.mjs` เปิด http://localhost:8787 (ข้อมูลอยู่ในหน่วยความจำ หายเมื่อปิด)
- `node dev/sim.mjs` จำลอง 40 คนในโหมดปราบบอส (ต้องเริ่ม serve ใหม่ก่อน)
- `node dev/items.mjs` ตรวจไอเทม หีบ และการเดินทะลุขอบทุกแบบ รันทุกครั้งที่แก้ `lib/roam.mjs`
- `node dev/bots.mjs http://localhost:8787 <รหัสห้อง> 30 120` ส่งบอตเข้าห้อง
- เผยแพร่: `npx netlify-cli deploy --build --prod --site d27bb98a-9a51-4c0b-98a1-67faccc16297` (ใช้เครดิต Netlify ทุกครั้ง และห้องที่กำลังเล่นจะสะดุดชั่วครู่)

## กติกาที่ต้องรักษา
- เฉลยห้ามส่งถึงนักเรียนก่อนตอบหรือหมดเวลา ทุกผลตัดสินที่เซิร์ฟเวอร์
- `s.hold` คือโลกหยุดอยู่ (pause, boss, speak) ทุกอย่างที่นับเวลาต้องเลื่อนตามใน `resume()`
- ย้ายแมพด้วยการเดินทะลุขอบจอเท่านั้น แผนที่โลกมีไว้ดูอย่างเดียว
- แกล้งหน้าจอบังได้เฉพาะแมพ ห้ามบังคำถาม
- ห้องละไม่เกิน 200 คน (ขีดจำกัดราว 200+ การเชื่อมต่อต่อ instance ของ Netlify)
- ขโมยได้เฉพาะเหรียญ พลัง (xp) จากการตอบถูกไม่หาย และไม่มีใครตกรอบ
- ข้อความจากผู้ใช้ต้องผ่าน `esc()` ก่อนใส่ HTML
- อย่าเปลี่ยนชื่อ store `daenquest` เพราะชุดคำถามและรหัสผ่านครูอยู่ในนั้น

## GitHub Pages (เว็บหลักตอนนี้)
- https://theptewand-lab.github.io/panda-world/ เสิร์ฟจากโฟลเดอร์ `docs/` ของ branch `main`
- ไม่มีเซิร์ฟเวอร์: `pages/p2p.js` ให้เบราว์เซอร์ครูรันกติกาใน `lib/` แล้วนักเรียนต่อผ่าน WebRTC (PeerJS) ชุดคำถามเก็บใน IndexedDB ของเครื่องครู
- แก้ใน `public/`, `lib/`, `pages/` เท่านั้น แล้วรัน `node dev/build-pages.mjs` ก่อน commit ห้ามแก้ `docs/` ตรง ๆ

- หน้าแรก: ลิงก์หลักเห็นหน้าเปิดเกม (`splash()` ใน play.js) มีปุ่มเข้าเล่นกับปุ่มครูมุมขวาบน, `#play` คือหน้าใส่รหัส, `?code=` จาก QR ข้ามหน้าเปิดไปเลย

- เวทฮีโร่: กติกา `lib/magic.mjs` (มานา 3, ร่าย 1.4 วิ, ครูหยุดเกมแล้วคืนมานา), ภาพ `public/spell.js` (`SPELL` ชื่อ/ผล/สี), ข้อความ `cast` แล้ว `boom` ถึงคนในแมพเดียวกันกับจอครู เพิ่มฮีโร่ใหม่ต้องเพิ่มทั้งสองไฟล์และเสียงใน `sound.spell`
- เวทโตตามเลเวล: `rankOf(xp)` ใน `lib/magic.mjs` ให้ 1-5 ดาวที่เลเวล 1/3/5/7/10 (ต้องตรงกับ `STEPS` ใน `public/spell.js`), `UP` คือข้อความสิ่งที่ได้เพิ่ม, `levelCheck` ประกาศเลเวลอัป
- เพิ่มฮีโร่ใหม่: `HEROES` (game.mjs), `HERO` และเสียง (common.js), `SPELLS`+`case` (magic.mjs), `SPELL`+`UP`+ภาพ (spell.js), `img/hero-<id>.webp` 360px, `HS` ใน dev/items.mjs
- คำสาปลดเลเวล (`drain`): `p.curse {n,left}` ใน `lib/magic.mjs` ลดเฉพาะเลเวลที่ใช้จริง (`lvOf`) คะแนนและ xp ไม่หาย ตอบถูก 3 ข้อหาย, เวททุกตัวตั้งแต่ 3 ดาวใช้ได้ (`levelDown`: เพื่อนเลเวลสูงสุดในแมพ, 5 ดาวลด 2 ขั้น, Meteor Storm โดนทุกคนที่ดาวตกใส่)
- เช็กจอมือถือ: ทดสอบทั้ง Chromium และ WebKit (Safari จัด aspect-ratio ใน grid ต่างกัน), หน้านักเรียนใช้ safe-area (`--sl --sr --sb`), หน้าครูไม่ใช้ viewport-fit=cover
- หีบตกจากฟ้า: `dropChests` ใน roam.mjs ใส่ `e.land` (เวลาถึงพื้น เก็บได้หลังจากนั้น) ส่งเป็น `d` ใน card, ภาพ `skyChest` ใน world.js, เสียง `sound.fall/land`
- สลับตัวเลือก: `deal(qi)` ใน roam.mjs สลับใหม่ทุกครั้งที่ถาม (มอนสเตอร์ ดวล บอส) ตรวจคำตอบจาก `q.x`/`hold.x` เท่านั้น ห้ามใช้ `s.qs[qi].correct` กับคำตอบนักเรียน
- วงในโหมดหนีหุ่นยนต์: `ringsFor(n)` ใน chase.mjs 3-10 วงตามคนที่ยังรอด ขนาดวง `rx, ry` ส่งมากับ zone, สนามแนวตั้ง 2200×3000 เริ่มด้านล่างวิ่งขึ้น (`FX/FY` ใน chase.mjs ต้องตรงกับ `FW, L` ใน robot.js), ฉายภาพด้วย `deep` (จอครู) กับ `flat` (มือถือ ซูมออกตอน ready แล้วตามตัว) ใน `View.arena`
- ภารกิจพูด: กติกา `lib/speak.mjs` (`judge` เทียบโจทย์กับข้อความที่ได้ยินทีละคำเป็น %, ผ่าน 70, คนละ 3 ครั้ง, `h.solo` = พูดทีละคน), ไมค์ `public/mic.js` ใช้ Web Speech API ของเบราว์เซอร์ (Chrome/Safari เท่านั้น ใช้ในแอป LINE ไม่ได้), มือถือ `speak/speakUI/talk/spoken` ใน roam-play.js, จอครู `drawSpeak/drawSpk` ใน hold-ui.js, ค่าต่อประโยคเก็บใน `p.said`
- ปุ่มฝนเหรียญ หีบ ช่วยคนตามหลัง: กดซ้ำได้เสมอ ส่ง `pow` ให้ทุกจอเล่น `public/pow.js` ถ้านักเรียนกำลังตอบคำถามไม่เล่น และ `powOff()` เก็บทันทีเมื่อคำถามเด้ง
- บอสบุกโลก: ครบ 5 ข้อเสมอ เรียงง่ายไปยาก (`bossDeck`), เวลาและพลังโจมตีตาม `HARD` ใน powers.mjs, บอสล้มได้ข้อ 5 เท่านั้น แล้วกลับโหมดผจญภัยเอง
- `public/open.js` รันก่อนทุกสคริปต์: ถ้าเปิดใน LINE จะเติม `openExternalBrowser=1` ให้เด้งไป Chrome/Safari เอง QR ก็มีพารามิเตอร์นี้
- โหมดหนีหุ่นยนต์ (ปุ่มพลังครู `run`): กติกา `lib/chase.mjs` (hold k=run, แมพชั่วคราว "run", ขั้น ready/run/shock/end 5 รอบยากขึ้นตามตาราง `HARD` ครบแล้วกลับโหมดผจญภัยเอง จำนวนที่แต่ละวงต่างกันชัด (`split`) และสลับกลางทาง (`runSwap` ข้อความ `caps`) ให้แย่งกันย้าย, หมดเวลาแล้ววงไหนคนเกินโดนช็อตทั้งวง ที่รวมจึงต้องไม่น้อยกว่าคนที่รอด, ตกหมดทั้งห้องให้ฟื้นทุกคน ไม่มีคำถาม ครูสั่งไว้ว่ากดแล้วนับ 3 วิแล้ววิ่งเลย), ภาพวาดด้วยโค้ดใน `public/robot.js`, จอครู `drawRun` ใน hold-ui.js (เสียงนับใช้ speechSynthesis), มือถือ `robot()` ใน roam-play.js ตำแหน่งเดิมคืนด้วย `runHome()`
