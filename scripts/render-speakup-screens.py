"""Рендер экранов бота SpeakUp Chinese в рамке iPhone (824x1702, прозрачные углы).

Тексты — из messages.properties бота, данные учеников вымышленные.
Запуск: python render.py <папка_вывода>
"""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image

OUT = Path(sys.argv[1])
OUT.mkdir(parents=True, exist_ok=True)

CSS = r"""
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:412px;height:851px;background:transparent;overflow:hidden;
 font-family:-apple-system,"SF Pro Text","Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;-webkit-font-smoothing:antialiased}
.phone{position:absolute;inset:0;border-radius:66px;padding:4px;
 background:linear-gradient(145deg,#d9d6d0 0%,#8d8a85 18%,#efece6 40%,#7c7974 62%,#cfccc6 82%,#9a9792 100%);
 box-shadow:inset 0 0 0 1px rgba(0,0,0,.35)}
.bezel{position:absolute;inset:4px;border-radius:62px;background:#050505;padding:9px}
.btn-side{position:absolute;width:4px;border-radius:2px;background:linear-gradient(90deg,#77746f,#cfccc6)}
.screen{position:relative;width:100%;height:100%;border-radius:53px;overflow:hidden;
 background:
  radial-gradient(circle at 18% 12%,rgba(255,214,170,.55) 0,rgba(255,214,170,0) 38%),
  radial-gradient(circle at 90% 70%,rgba(255,170,150,.45) 0,rgba(255,170,150,0) 42%),
  linear-gradient(160deg,#f3c9a2 0%,#e79b86 45%,#c96f6f 100%)}
.pattern{position:absolute;inset:0;opacity:.13;font-size:21px;line-height:52px;color:#5a1d1d;
 letter-spacing:30px;word-spacing:6px;padding:6px 0 0 10px;transform:rotate(-12deg) scale(1.25);white-space:normal}
.island{position:absolute;top:11px;left:50%;transform:translateX(-50%);width:118px;height:35px;border-radius:20px;background:#000;z-index:5}
.status{position:absolute;top:0;left:0;right:0;height:54px;display:flex;justify-content:space-between;align-items:center;
 padding:4px 30px 0 44px;font-weight:600;font-size:16.5px;color:#111;z-index:4}
.status .icons{display:flex;gap:6px;align-items:center}
.bars{display:flex;gap:2px;align-items:flex-end;height:12px}.bars i{display:block;width:3px;background:#111;border-radius:1px}
.batt{width:25px;height:12px;border-radius:4px;border:1.5px solid rgba(0,0,0,.45);padding:1.5px;position:relative}
.batt b{display:block;height:100%;width:78%;background:#111;border-radius:2px}
.header{position:absolute;top:54px;left:0;right:0;height:52px;display:flex;align-items:center;justify-content:space-between;padding:0 12px;z-index:4}
.back{height:40px;min-width:62px;border-radius:20px;background:rgba(255,255,255,.72);backdrop-filter:blur(10px);
 display:flex;align-items:center;gap:4px;padding:0 12px 0 8px;font-size:15px;color:#111}
.back svg{width:12px;height:20px}
.back .cnt{background:#111;color:#fff;border-radius:10px;font-size:13px;font-weight:600;padding:1px 7px}
.title{height:44px;border-radius:22px;background:rgba(255,255,255,.72);padding:4px 22px;text-align:center;line-height:1.15}
.title b{display:block;font-size:16px;color:#111}.title span{font-size:12.5px;color:#7a7a7a}
.ava{width:42px;height:42px;border-radius:50%;background:linear-gradient(150deg,#e8433a,#a3121b);color:#ffe6a6;
 display:flex;align-items:center;justify-content:center;font-size:21px;font-weight:700;box-shadow:0 0 0 2px rgba(255,255,255,.75);
 font-family:"Microsoft YaHei","PingFang SC",sans-serif}
.chat{position:absolute;top:110px;bottom:70px;left:0;right:0;display:flex;flex-direction:column;justify-content:flex-end;gap:6px;padding:0 8px;overflow:hidden}
.msg{max-width:88%;background:#fff;border-radius:17px;padding:7px 11px 6px;font-size:14.6px;line-height:1.36;color:#111;position:relative;
 box-shadow:0 1px 1px rgba(0,0,0,.08);align-self:flex-start}
.msg.in{border-bottom-left-radius:6px}
.msg.out{align-self:flex-end;background:#effdde;border-bottom-right-radius:6px}
.msg .t{float:right;font-size:11px;color:#9a9a9a;margin:7px 0 -4px 10px}
.msg.out .t{color:#5aa155}
.msg i{color:#555}.msg s{color:#888}
.msg .gap{height:7px}
.kb{display:flex;flex-direction:column;gap:4px;max-width:88%;width:88%;align-self:flex-start;margin-top:-2px}
.kb.full{width:100%;max-width:100%}
.kb .row{display:flex;gap:4px}
.kb .b{flex:1;height:38px;border-radius:12px;background:rgba(120,38,38,.32);backdrop-filter:blur(8px);color:#fff;
 font-size:14.2px;font-weight:500;display:flex;align-items:center;justify-content:center;text-align:center;padding:0 6px;white-space:nowrap}
.photo{width:205px;height:252px;border-radius:14px;overflow:hidden;background:#f4f5f7;display:flex;flex-direction:column;padding:16px 16px;
 font-size:11px;color:#333;gap:5px;align-self:flex-start}
.photo.out{align-self:flex-end}
.photo .bank{font-weight:700;font-size:13px;color:#d8282c}
.photo .ok{width:42px;height:42px;border-radius:50%;background:#2ab25a;color:#fff;display:flex;align-items:center;justify-content:center;font-size:24px;margin:6px auto}
.photo .sum{font-size:20px;font-weight:700;text-align:center;color:#111}
.photo .row2{display:flex;justify-content:space-between;color:#777;border-top:1px solid #e3e3e3;padding-top:5px}
.doc{display:flex;gap:10px;align-items:center}
.doc .ic{width:44px;height:44px;border-radius:50%;background:#2a9d5c;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:12px}
.doc small{display:block;color:#8a8a8a;font-size:12px}
.bottom{position:absolute;left:0;right:0;bottom:0;height:76px;display:flex;align-items:flex-start;gap:7px;padding:8px 12px 0;z-index:4}
.menu{height:40px;border-radius:20px;background:#3e86f5;color:#fff;font-size:15px;font-weight:600;display:flex;align-items:center;gap:6px;padding:0 15px}
.circ{width:40px;height:40px;border-radius:50%;background:rgba(255,255,255,.8);display:flex;align-items:center;justify-content:center;color:#555;font-size:18px}
.input{flex:1;height:40px;border-radius:20px;background:rgba(255,255,255,.8);color:#9a9a9a;font-size:15.5px;display:flex;align-items:center;padding:0 14px}
.home{position:absolute;bottom:8px;left:50%;transform:translateX(-50%);width:134px;height:5px;border-radius:3px;background:#111;z-index:6}
"""

PATTERN = ("学 说 汉 字 你 好 中 文 书 写 读 听 " * 40)


def page(chat_html, clock="19:42"):
    return f"""<!doctype html><html><head><meta charset="utf-8"><style>{CSS}</style></head><body>
<div class="phone">
 <span class="btn-side" style="left:-1px;top:150px;height:30px"></span>
 <span class="btn-side" style="left:-1px;top:205px;height:56px"></span>
 <span class="btn-side" style="left:-1px;top:272px;height:56px"></span>
 <span class="btn-side" style="right:-1px;top:228px;height:88px"></span>
 <div class="bezel"><div class="screen">
  <div class="pattern">{PATTERN}</div>
  <div class="island"></div>
  <div class="status"><span>{clock}</span><span class="icons">
   <span class="bars"><i style="height:4px"></i><i style="height:6px"></i><i style="height:9px"></i><i style="height:12px"></i></span>
   <svg width="17" height="12" viewBox="0 0 17 12"><path d="M8.5 2.2c2.4 0 4.6.9 6.3 2.5l1.2-1.3C14 1.4 11.4.4 8.5.4S3 1.4 1 3.4l1.2 1.3C3.9 3.1 6.1 2.2 8.5 2.2zm0 3.6c1.4 0 2.7.5 3.7 1.5l1.3-1.3C12.1 4.7 10.4 4 8.5 4S4.9 4.7 3.5 6l1.3 1.3c1-1 2.3-1.5 3.7-1.5zm0 3.5c-.6 0-1.1.2-1.5.6l1.5 1.6 1.5-1.6c-.4-.4-.9-.6-1.5-.6z" fill="#111"/></svg>
   <span class="batt"><b></b></span></span></div>
  <div class="header">
   <div class="back"><svg viewBox="0 0 12 20"><path d="M10 2 2 10l8 8" stroke="#111" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg><span class="cnt">4</span></div>
   <div class="title"><b>SpeakUp Chinese</b><span>бот</span></div>
   <div class="ava">说</div>
  </div>
  <div class="chat">{chat_html}</div>
  <div class="bottom"><div class="menu">☰ Меню</div><div class="circ"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#666" stroke-width="2" stroke-linecap="round"><path d="M21 11.5 12.6 20a5.5 5.5 0 0 1-7.8-7.8l8.5-8.5a3.7 3.7 0 0 1 5.2 5.2l-8.5 8.5a1.8 1.8 0 0 1-2.6-2.6l7.8-7.8"/></svg></div><div class="input">Сообщение</div><div class="circ"><svg width="20" height="22" viewBox="0 0 24 24" fill="none" stroke="#666" stroke-width="2" stroke-linecap="round"><rect x="9" y="2.5" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3.5"/></svg></div></div>
  <div class="home"></div>
 </div></div>
</div></body></html>"""


def m(html, t, out=False):
    return f'<div class="msg {"out" if out else "in"}">{html}<span class="t">{t}{" ✓✓" if out else ""}</span></div>'


def kb(rows, full=False):
    r = "".join('<div class="row">' + "".join(f'<div class="b">{b}</div>' for b in row) + "</div>" for row in rows)
    return f'<div class="kb{" full" if full else ""}">{r}</div>'


SCREENS = {
    # 1. Меню преподавателя + уведомление об отсутствии
    "speakup-admin-menu": page(
        m("Алия Сейткали (HSK 3 · вечер) не сможет прийти на занятие ср 09.12 19:00.", "18:05")
        + m("/start", "19:41", out=True)
        + m("<b>SpeakUp Chinese</b><br>Выберите раздел.", "19:41")
        + kb([["Сегодня"], ["Группы", "Студенты"], ["Оплаты", "Отчёт"], ["Курс юаня", "Настройки"]], full=True)
    ),
    # 2. Отметка урока
    "speakup-mark-lesson": page(
        m("<b>Урок вт 08.12 17:00 отмечен.</b><br>Осталось 1 занятие: Дмитрий Ли<br>Напоминаний об оплате следующего пакета: 1.", "18:05")
        + m("<b>Сегодня, вт 08.12</b><br>• 17:00 HSK 1 · утро — проведён<br>• 19:00 HSK 3 · вечер — ⚠ не отмечен<br>• 20:30 Индивидуально · Тимур — запланирован", "20:31")
        + m("Отметьте занятие <b>HSK 3 · вечер</b> — вт 08.12 19:00.", "20:32")
        + kb([["Все были"], ["Отметить отсутствующих"], ["Урок не состоялся"]], full=True),
        clock="20:33",
    ),
    # 3. Студент: напоминание об оплате в рублях по курсу ЦБ
    "speakup-student-payment": page(
        m("<b>Пора оплатить следующий пакет — №3, занятий: 4</b><div class='gap'></div>"
          "Предварительно: <b>16 523 ₽</b> (1 400 ¥ по курсу ЦБ 11,24 ₽ + 5% на сегодня).<br>"
          "<i>Нажмите «Оплатить»: бот зафиксирует сумму до конца дня по времени школы.</i><div class='gap'></div>"
          "Оплатить до: 12.12.2026<br>В текущем пакете осталось занятий: 1.", "10:00")
        + kb([["Оплатить"]], full=True)
        + m("К оплате: <b>16 523 ₽</b>. Сумма зафиксирована до конца 08.12.2026 по времени школы (UTC+8).<div class='gap'></div>"
            "Реквизиты: перевод по номеру +7 9•• •••-••-15<br>Переведите указанную сумму, затем отправьте чек сюда.", "10:02"),
        clock="10:03",
    ),
    # 4. Студент: расписание и «Не смогу прийти»
    "speakup-student-schedule": page(
        m("Напоминание: занятие <b>HSK 3 · вечер</b> — вт 08.12 19:00.<br>Ссылка: zoom.us/j/•••", "18:00")
        + m("Группа: <b>HSK 3 · вечер</b><br>Занятия: вт, ср 19:00<br>Ссылка на урок: zoom.us/j/•••<div class='gap'></div>"
          "<b>Ближайшие занятия — HSK 3 · вечер</b><br>• вт 08.12 19:00<br>• ср 09.12 19:00 — вы предупредили, что не придёте<br>"
          "• <s>вт 15.12 19:00</s> — перенесено на чт 17.12 19:00<br>• ср 16.12 19:00", "18:04")
        + kb([["Не смогу: вт 08.12 19:00"], ["Всё-таки буду: ср 09.12 19:00"], ["Не смогу: чт 17.12 19:00"], ["« Назад"]], full=True),
        clock="18:05",
    ),
    # 5. Админ: чек на проверке
    "speakup-receipt": page(
        '<div class="photo"><span class="bank">Мой банк</span><span>Перевод выполнен</span><div class="ok">✓</div>'
        '<div class="sum">16 523 ₽</div><div class="row2"><span>Дата</span><span>08.12.2026</span></div>'
        '<div class="row2"><span>Получатель</span><span>Ксения К.</span></div><div class="row2"><span>Статус</span><span>Успешно</span></div></div>'
        + m("<b>Чек</b> от Мария Ким за пакет №3 (4 зан.)<br>Сумма: 16 523 ₽ (1 400 ¥)", "10:07")
        + kb([["Подтвердить"], ["Другая сумма", "Отклонить"]], full=True)
        + m("Оплата подтверждена.", "10:15"),
        clock="10:16",
    ),
    # 6. Отчёт за месяц
    "speakup-report": page(
        m("/report", "09:00", out=True)
        + m("<b>Отчёт за ноябрь 2026</b><div class='gap'></div>• HSK 1 · утро: проведено 8, отменено 1<br>• HSK 3 · вечер: проведено 9, отменено 0<br>"
            "• Индивидуально · Тимур: проведено 4, отменено 0<div class='gap'></div>Поступления: 9 800 ¥ и 49 569 ₽<br>Оплачено пакетов: 10<br>Долгов: 1 на 1 400 ¥", "09:00")
        + kb([["Скачать XLSX", "Скачать CSV"]], full=True)
        + m('<div class="doc"><span class="ic">XLSX</span><span>report-2026-11.xlsx<small>14 КБ · 4 листа</small></span></div>', "09:01"),
        clock="09:02",
    ),
}

with sync_playwright() as p:
    try:
        browser = p.chromium.launch()
    except Exception:
        browser = p.chromium.launch(channel="msedge")
    pg = browser.new_page(viewport={"width": 412, "height": 851}, device_scale_factor=2)
    for name, html in SCREENS.items():
        pg.set_content(html)
        pg.wait_for_timeout(250)
        png = OUT / f"{name}.png"
        pg.screenshot(path=str(png), omit_background=True)
        img = Image.open(png)
        img.save(OUT / f"{name}.webp", "WEBP", quality=88, method=6)
        print(name, img.size)
    browser.close()
