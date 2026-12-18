"""Sinh episode.json (WeltKompass v2) cho bản dựng lại tập 1 Island từ KẾ HOẠCH HÌNH bên dưới.

  python scripts/weltkompass/iceland-45-fakten-v2/tools/build-manifest.py

Giữ nguyên VO v1 (95 cue, words.json của tập 1). Mỗi cue = danh sách shot; điểm cắt theo từ ("Wort", "Wort#2")
hoặc tự chia đều theo mốc từ. B-roll = id Pixabay (AI đã xem ảnh thu nhỏ, ghi chú ở broll-pool-notes.json) hoặc
clip Commons của tập 1 ("c:lava"…); một clip dài được chia ĐOẠN cho nhiều shot (profile.budget.clipSegments).
Sửa kế hoạch ở đây rồi chạy lại – đừng sửa episode.json bằng tay.
"""
import json
import re
import sys
import subprocess
import unicodedata
import wave
from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]
EP = ROOT / "scripts/weltkompass/iceland-45-fakten-v2"
V1 = ROOT / "scripts/documentary/iceland-45-fakten"
EPID = "iceland-45-fakten-v2"
v1 = json.loads((V1 / "episode.json").read_text(encoding="utf-8"))
WORDS = json.loads((V1 / "words.json").read_text(encoding="utf-8"))
POOL = json.loads((EP / "broll-pool.json").read_text(encoding="utf-8"))
NOTES = json.loads((EP / "broll-pool-notes.json").read_text(encoding="utf-8"))
COMMONS = json.loads((ROOT / f"source/documentary/{EPID}/commons-index.json").read_text(encoding="utf-8"))
PROFILE = json.loads((ROOT / "documentary/profiles/weltkompass/v2.json").read_text(encoding="utf-8"))
LEAD, OUTRO, GAP_DEF = PROFILE["timing"]["leadIn"], PROFILE["timing"]["outro"], PROFILE["timing"]["defaultGapAfter"]
CS = PROFILE["budget"]["clipSegments"]

# clip tư liệu Commons của tập 1 (1920×1080, đã có file) – dùng như B-roll, credit hiện ở nhãn nguồn
COMMONS_CLIPS = {
    "lava": ("images/documentary/iceland-45-fakten/lava.mp4", "Mladen Stojanovic · CC BY 3.0 · Wikimedia Commons", 12.9, "Fagradalsfjall 2021, Lava"),
    "puffin": ("images/documentary/iceland-45-fakten/puffin-clip.mp4", "buffy goodman · CC BY 3.0 · Wikimedia Commons", 16.0, "Papageitaucher Island"),
    "waterfall": ("images/documentary/iceland-45-fakten/waterfall.mp4", "Alexander Grebenkov · CC BY 3.0 · Wikimedia Commons", 18.0, "Gullfoss"),
    "thingvellir": ("images/documentary/iceland-45-fakten/thingvellir-clip.mp4", "CaptainOates · CC BY 2.0 · Wikimedia Commons", 16.0, "Þingvellir Panorama"),
}

# ---------------------------------------------------------------- loại shot
def B(*ids, text=None, tr=None):                       # clip B-roll; ids = ứng viên theo thứ tự ưu tiên
    return {"t": "B", "ids": ids, "text": text, "tr": tr}
def P(photo, kicker, title, bg, side=None):            # ảnh Commons trong khung trên nền B-roll
    return {"t": "P", "photo": photo, "kicker": kicker, "title": title, "bg": bg, "side": side}
def S(value, label, kicker, bg, bar=None, barLabel=None, at=None, side=None):   # một con số lớn
    return {"t": "S", "value": value, "label": label, "kicker": kicker, "bg": bg, "bar": bar, "barLabel": barLabel, "at": at, "side": side}
def T(name=None, to=None, **kw):                       # chuyến bay địa hình 3D nối tiếp
    return {"t": "T", "name": name, "to": to, "kw": kw}
def K(heading, items, variant=0):                      # kinetic-atlas (≤ 8/tập)
    return {"t": "K", "heading": heading, "items": items, "variant": variant}
def C(n, title, subtitle, bg):                         # thẻ mở chương trên B-roll
    return {"t": "C", "n": n, "title": title, "subtitle": subtitle, "bg": bg}
def G(graphic, params):                                # đồ hoạ riêng tập 1 (mặt cắt địa chất, vòng mặt trời)
    return {"t": "G", "graphic": graphic, "params": params}
def D(asset, region=None, label=None):                 # tư liệu dạng document (bản thảo, logo)
    return {"t": "D", "asset": asset, "region": region, "label": label}
def TL(items):                                         # timeline
    return {"t": "TL", "items": items}

# địa điểm (lon, lat)
THING, REYKJANES, VATNA, SKEID, REYNIS, KJOS = [-21.1158, 64.2542], [-22.3, 63.9], [-16.8, 64.4], [-17.3, 63.95], [-19.04, 63.40], [-21.53, 64.30]
WESTF, LATRA, SURTSEY, HIGHL, AKUR, KEF, RVK = [-22.4, 66.0], [-24.53, 65.50], [-20.60, 63.30], [-19.06, 63.99], [-18.09, 65.68], [-22.62, 63.98], [-21.94, 64.15]

# ---------------------------------------------------------------- KẾ HOẠCH HÌNH (cue → [shot…], cắt theo từ)
PLAN = {
 # Hook
 "v001": ([B(152085, 219833), B(168670, 266644), B(91362, 183590)], ["Heißes", "Geschwister"]),
 "v002": ([B(21303, 37197), B(127417, 62004)], ["Was"]),
 "v003": ([T("Island", wide=True, kicker="WELTKOMPASS", title="45 Fakten über Island")], []),
 # Kapitel 1 – Feuer und Eis
 "v004": ([C(1, "Feuer und Eis", "Wie die Insel entsteht", (5331, 155842)), G("strata-3d", {"mode": "section", "heading": "Ein Rücken mitten im Atlantik"}), B(260564, 152174)], ["Entlang", "Unter"]),
 "v005": ([B(219833, 211700), B(129822, 61989)], ["Anderswo"]),
 "v006": ([T("Þingvellir", THING), P("v1-silfra", "SILFRA · ÞINGVELLIR", "Felswände unter der Wasseroberfläche", (98725, 358)), B(59983, 62003)], ["Eine davon", "Die Spalte"]),
 "v007": ([G("strata-3d", {"mode": "dive", "heading": "Hinab in die Riftzone"}), P("v1-silfra-dive", "SILFRA", "Eine von vielen sichtbaren Strukturen", (359, 358))], ["Silphra"]),
 "v008": ([B(160630, 61996), P("geo-krafla", "KRAFLA · NORDOSTISLAND", "Teil eines größeren Vulkansystems", (165041, 165042)), B(61996, 160630)], ["Vulkanologinnen", "Zu einem"]),
 "v009": ([B(378988, 91363), T("Reykjanes", REYKJANES, seismic=True)], ["Auf"]),
 "v010": ([T("Vatnajökull", VATNA), P("v1-glacier", "VATNAJÖKULL · SKAFTAFELL", "Eis über vulkanisch aktivem Grund", (307309, 295357)), B(385074, 385083)], ["Unter", "Wärme"]),
 "v011": ([P("ice-lagoon", "JÖKULSÁRLÓN", "Schmelzwasser sucht seinen Weg", (282837, 234081)), T("Skeiðarársandur", SKEID), B(167924, 209747)], ["Eine", "Auch"]),
 "v012": ([B(168670, 266644), S("90 %", "der Energie für die häusliche Raumheizung stammten 2020 aus Geothermie", "ENERGIE · 2020", (184332, 4432), bar=0.9, barLabel="von 100 % Raumheizung", at="@90")], ["Laut"]),
 "v013": ([P("v1-geothermal", "NESJAVELLIR", "Eine Quelle für viele Gebäude", (47618, 47617)), K("Vom Bohrloch zum Heizkörper", [["Quelle", "heißes Wasser aus dem Untergrund"], ["Leitung", "das Fernwärmenetz verteilt"], ["Heizkörper", "Wärme in der Wohnung"]], 1), B(222990, 38316)], ["Auf", "Ein Teil"]),
 "v014": ([P("v1-greenhouse", "FRIÐHEIMAR · SÜDISLAND", "Tomaten unter Glas", (25281, 37005)), B(988, 3443)], ["Eine"]),
 "v015": ([B(147, 25281), P("green-rows", "GEWÄCHSHAUS", "Drinnen läuft der Anbau weiter", (2362, 2431))], ["Der"]),
 "v016": ([B(62002, 62005), P("east-forest", "HALLORMSSTAÐASKÓGUR · OSTISLAND", "Auch Wald gehört zur Geschichte der Insel", (3719, 3775)), B(120029, 295126, 62016, 62028), B(62005, 62002)], ["Isländische", "Rodung", "Hinzu"]),
 "v017": ([B(2003, 2004), B(21841, 12297)], ["Die"]),
 "v018": ([T("Reynisfjara", REYNIS), P("basalt-wall", "REYNISFJARA", "Basalt, dunkler Sand und Brandung", (295127, 129822)), B(129822, 295127)], ["Das", "So"]),
 "v019": ([P("v1-beach", "REYNISFJARA", "Eine Welle kann weiter laufen als die vorige", (61989, 61988)), B(59967, 59973)], ["Die wichtigste"]),
 "v020": ([B(2153, 210345), B(2154, 4432), B(353829, 125806)], ["Verantwortlich", "Der"]),
 "v021": ([B(2805, 3247), B(61990, 4435)], ["In"]),
 # Kapitel 2 – Leben am Rand
 "v022": ([C(2, "Leben am Rand", "Wie Tiere und Pflanzen ankommen", (138668, 33193)), T("Kjós", KJOS), S("3", "Tiere der Art Culiseta annulata, bestätigt im Oktober 2025", "MÜCKEN IN ISLAND", (394, 395))], ["Im", "Sie"]),
 "v023": ([K("Was der Fund zeigt", [["Ja", "Die Tiere waren dort."], ["Offen", "Ob sich eine Population am Fundort hält."]], 3), B(395, 394), B(279655, 151040)], ["Ob", "Eine alte"]),
 "v024": ([P("v1-fox", "POLARFUCHS", "Das einzige ursprünglich heimische Landsäugetier", (62007, 32310)), B(3344, 2232)], ["Wale"]),
 "v025": ([P("south-cliff", "LÓNDRANGAR · SNÆFELLSNES", "Küsten und Klippen als Lebensraum", (61988, 61989)), T("Westfjorde", WESTF), B(307130, 167924)], ["Mit", "Diese"]),
 "v026": ([B(62028, 295126), P("v1-horse", "TÖLT", "Eine Gangart mit vier Takten", (120029, 295126, 62016, 62028))], ["Der"]),
 "v027": ([B(295126, 62028, 62016, 120029), K("Pferde und Gesundheitsregeln", [["Einfuhr", "lebender Pferde eingeschränkt"], ["Rückkehr", "auch für ausgeführte Tiere"]], 0), B(1384, 2283)], ["Island", "Ein Turnier"]),
 "v028": ([B("c:puffin", 150425)], []),
 "v029": ([T("Látrabjarg", LATRA), B(2945, 5013), P("v1-puffin", "LÁTRABJARG", "Die Klippe ist nur ein Teil des Vogeljahres", (61990, 133835))], ["Wer", "Die Klippe"]),
 "v030": ([B(295126, 120029, 62016, 2677), P("rettir-pens", "RÉTTIR · HERBST", "Die Schafe werden den Betrieben zugeteilt", (2677, 2678))], ["Beim"]),
 "v031": ([B(2678, 2677), K("Ein Rad aus Pferchen", [["Mitte", "die ganze Herde"], ["Abteile", "je ein Betrieb"]], 2)], ["Die Geometrie"]),
 "v032": ([T("Surtsey", SURTSEY), B(152174, 130156), B(62007, 59970)], ["Aus", "Fachleute"]),
 "v033": ([B(3533, 4639), B(138668, 33193)], ["Der"]),
 "v034": ([P("v1-shark", "HÁKARL", "Grönlandhai, verarbeitet und getrocknet", (47616, 6412)), B(6412, 47616)], ["Das"]),
 "v035": ([B(33737, 154943), B(7998, 638)], ["Für"]),
 "v036": ([B(4315, 7648), P("skyr-table", "SKYR", "Die feste Masse aus der Milch", (7648, 7647)), K("Eine Verarbeitung, mehrere Produkte", [["Skyr", "die feste Masse"], ["Mysa", "die Molke"], ["Konserviert", "mit saurer Molke"]], 1), B(42968, 59030)], ["Beim", "Die Molke", "In der"]),
 "v037": ([P("snow-island", "ISLAND IM WINTER", "Mit dem Vorhandenen durch das Jahr", (141918, 158297)), B(158297, 33098)], ["Die"]),
 "v038": ([B("c:waterfall", 6998), P("winter-falls", "GULLFOSS", "Der Wind trägt die Gischt", (6998, 295109)), B(59979, 155914)], ["Der Fall", "Im Bild"]),
 "v039": ([B(2083, 208970), B(27275, 41146)], ["Bei"]),
 # Kapitel 3 – Namen und Geschichten
 "v040": ([C(3, "Namen und Geschichten", "Wie Kultur weitergegeben wird", (47617, 47618)), K("Ein Vorname, zwei Nachnamen", [["Jón", "Elternteil"], ["Jónsson", "Sohn"], ["Jónsdóttir", "Tochter"]], 0), B(47618, 91362)], ["Das", "Es"]),
 "v041": ([B(8851, 41146), B(41146, 27275), B(1027, 109)], ["Familiennamen", "Für"]),
 "v042": ([P("city-winter", "REYKJAVÍK", "Man spricht sich mit dem Vornamen an", (91362, 183590)), B(183590, 1887)], ["Vornamen"]),
 "v043": ([B(109, 1027), B(103, 3176, 117, 127, 149), B(995, 2283)], ["Ein Vorname", "Diese"]),
 "v044": ([B(117, 149), K("Neue Vornamen", [["Register", "zugelassene Namen nachsehen"], ["Prüfung", "Verfahren für neue Namen"]], 3), B(127, 117)], ["Für einen", "Eine Namensliste"]),
 "v045": ([B(3176, 103, 127, 117), B(149, 117)], ["Dahinter"]),
 "v046": ([S("2013", "Wettbewerb rund um die Genealogiedatenbank Íslendingabók", "ÍSLENDINGABÓK", (90, 177)), B(29879, 29884), B(1001, 103)], ["Ein Team", "Eine spielerische"]),
 "v047": ([B(2241, 996), B(1310, 818)], ["Dahinter"]),
 "v048": ([P("public-stones", "HULDUFÓLK", "Geschichten, gebunden an Felsen und Hügel", (62012, 59971)), B(59971, 62012), B(62003, 59983)], ["Sie", "Auf"]),
 "v049": ([B(321097, 342190), B(187688, 62004)], ["Eine Straße"]),
 "v050": ([D("v1-manuscript", [0.1, 0.25, 0.8, 0.18], "Isländische Handschrift · Beispiel"), P("library-reyk", "NATIONALBIBLIOTHEK · REYKJAVÍK", "Alte Texte, moderne Sprache", (818, 846))], ["Zwischen"]),
 "v051": ([B(12802, 11254), B(16356, 12897)], ["Genau"]),
 "v052": ([K("tölva", [["tala", "Zahl"], ["völva", "Seherin"], ["tölva", "Computer"]], 2), B(2807, 117)], ["Das passt"]),
 "v053": ([B(103, 3176, 117, 127, 149), P("language-sign", "HVERAGERÐI", "Isländische Wörter im Alltag", (59994, 34566))], ["Technischer"]),
 "v054": ([B(568, 21061), B(1310, 818), B(3565, 568)], ["Gemeint", "Ein"]),
 "v055": ([B(846, 1310), B(138, 4878)], ["den"]),
 "v056": ([S("13", "Jólasveinar kommen nacheinander", "WEIHNACHTEN IN ISLAND", (21061, 3565)), B(141918, 1373), B(2362, 2431)], ["Ihre", "Einer"]),
 "v057": ([B(1373, 2431), B(91362, 183590, 47617, 62003)], ["Und"]),
 # Kapitel 4 – Der Alltag auf der Insel
 "v058": ([C(4, "Der Alltag auf der Insel", "Wie sich Island organisiert", (154926, 154943))], []),
 "v059": ([T("Island", wide=True), P("v1-satellite", "ISLAND AUS DEM ALL", "Zwischen Nordamerika und Europa", (133835, 138668, 276050, 262331)), B(5331, 2945)], ["Wer", "Eine kleine"]),
 "v060": ([P("ice-sar", "ICE-SAR · FREIWILLIGE", "Rettungsteams im Gelände", (385077, 385083)), B(9654, 154926), B(6664, 62004, 187688, 127417, 62009)], ["Dort", "Ausrüstung"]),
 "v061": ([T("Hochland", HIGHL), B(5963, 3698)], ["Das"]),
 "v062": ([P("v1-pool", "SUNDHÖLL · REYKJAVÍK", "Warme Becken gehören zum Stadtleben", (348056, 348047)), B(3629, 152), B(38316, 222990)], ["An", "Es"]),
 "v063": ([B(168972, 39751), B(222990, 38316), B(3247, 152)], ["Wo", "Ein"]),
 "v064": ([S("2009", "endete der Betrieb der damaligen McDonald’s-Restaurants in Island", "WIRTSCHAFT", (79561, 79170)), P("mcd-iceland", "SUÐURLANDSBRAUT · REYKJAVÍK", "Ein ehemaliger McDonald’s-Standort", (1001, 7219)), B(20910, 2777)], ["Die", "Dadurch"]),
 "v065": ([B(47600, 20910), B(79170, 79561)], ["Genau"]),
 "v066": ([B(36006, 36007), B(2241, 996)], ["Aus"]),
 "v067": ([TL([{"date": "2009", "label": "gekauft"}, {"label": "aufbewahrt"}, {"label": "später ausgestellt"}]), B(7998, 2040), B(15523, 7127)], ["Sie", "Das"]),
 "v068": ([P("straeto-bus", "STRÆTÓ", "Bus, Auto, Flug oder Fähre", (127417, 187688)), S("0", "Eisenbahnlinien im öffentlichen Personenverkehr – heute", "UNTERWEGS IN ISLAND", (62004, 6664))], ["Einen öffentlichen"]),
 "v069": ([T("Ringstraße", AKUR), B(187688, 127417, 62004, 6664)], ["Über"]),
 "v070": ([S("930", "Auf dieses Jahr führt das Alþingi seine Geschichte zurück", "ALÞINGI", ("c:thingvellir", 62003)), T("Þingvellir", THING)], ["Der"]),
 "v071": ([P("thingvellir-visitors", "ÞINGVELLIR", "Der historische Versammlungsort", (62003, 59988)), P("v1-parliament", "ALÞINGISHÚSIÐ · REYKJAVÍK", "Hier tagt das Parlament heute", (183590, 91362, 47617, 47618)), B(91362, 183590, 47618), B(59988, 62003)], ["Das", "Beide", "Der eine"]),
 "v072": ([S("1989", "Am 1. März wurde stärkeres Bier in Island wieder legal verkauft", "BJÓRDAGURINN", (72, 56)), P("beer-gull", "GULL · ISLÄNDISCHES BIER", "Regeln entwickelten sich je Getränk unterschiedlich", (3917, 155842))], ["Die"]),
 "v073": ([B(56, 72), B(3190, 3525), B(1001, 7219)], ["Das Datum", "Die"]),
 "v074": ([S("1", "Platz für Island im Gleichstellungsindex des Weltwirtschaftsforums 2026", "GLEICHSTELLUNG", (1887, 3608)), B(117, 127), B(1887, 3608)], ["Der Index", "Eine"]),
 "v075": ([B(149, 8851), B(109, 1027), B(1027, 109)], ["Welche", "Zusammen"]),
 # Kapitel 5 – Licht, Wetter und Wandel
 "v076": ([C(5, "Licht, Wetter und Wandel", "Wie Island mit seinen Bedingungen lebt", (151040, 167925)), S("4", "Stunden Tag – gut vier – um die Wintersonnenwende in Reykjavík", "DEZEMBER", (33098, 158297))], ["Die Dämmerung"]),
 "v077": ([B(33098, 158297), G("solar-orbits", {"first": 0}), B(158297, 33098)], ["Im", "So"]),
 "v078": ([P("summer-sunset", "ISLAND · SOMMER", "Die Sonne geht sehr spät unter", (155842, 151040)), G("solar-orbits", {"first": 1}), B(167925, 151040)], ["In#2", "Ob"]),
 "v079": ([B(7127, 3136), B(3136, 4753)], ["sondern"]),
 "v080": ([P("grocery-selfoss", "KRÓNAN · SELFOSS", "Ein Korb aus Waren und Dienstleistungen", (2777, 20910)), B(20910, 47600), B(47600, 2777)], ["Island", "Dahinter"]),
 "v081": ([B(1015, 176), B(3525, 3190)], ["Der"]),
 "v082": ([B(3698, 5963), B(3899, 8258), B(2431, 2362)], ["Die", "Ein"]),
 "v083": ([T("Nordisland", AKUR), B(6664, 62004, 187688, 127417, 62009)], ["Je"]),
 "v084": ([B(47616, 6412), B(2277, 312), P("coast-watch", "KÜSTENWACHE · ÞÓR (2024)", "Die Küstenwache heute", (2945, 5331))], ["Bei", "Boote"]),
 "v085": ([B(154943, 154926), P("v1-harbor", "HAFEN REYKJAVÍK", "Eine Linie auf dem Meer, Folgen an Land", (33737, 6412))], ["Eine"]),
 "v086": ([S("3", "große Geschäftsbanken brachen 2008 zusammen", "FINANZKRISE 2008", (15523, 3134)), P("bank-reyk", "LANDSBANKINN · REYKJAVÍK", "Neue Banken übernahmen das Inlandsgeschäft", (3134, 1001)), B(5963, 3698)], ["Neue", "Die"]),
 "v087": ([B(16399, 16401), B(1001, 7219, 3134, 15523)], ["Sie"]),
 "v088": ([S("2,27 Mio.", "Abreisen ausländischer Passagiere über Keflavík (2025)", "TOURISMUS", (2283, 995)), P("airport-terminal", "KEFLAVÍK", "Knapp 400.000 Einwohner – Ende 2025", (157293, 1384))], ["Ende"]),
 "v089": ([B(1384, 2283, 995, 2675), B(144251, 4822), B(1020, 4822)], ["wie viele", "Die Belastung"]),
 "v090": ([P("assembly-plaque", "ÞINGVELLIR · UNESCO", "Ein Ort für viele Besucher", (316014, 316011)), B(59988, 59986), B(62003, 59983)], ["In", "Die"]),
 "v091": ([B(316011, 316014), B(47619, 120028)], ["Auf"]),
 "v092": ([T("Reykjanes", REYKJANES, seismic=True), B("c:lava", 91363), B(91363, 219833)], ["Sie", "Eine"]),
 "v093": ([T("Island", wide=True), P("v1-rift", "ALMANNAGJÁ · ÞINGVELLIR", "Dieselbe aktive Landschaft", (47617, 47618)), B(211700, 152085)], ["Hier", "Die"]),
 "v094": ([B(33193, 129822), B(168972, 168670), B(91362, 183590, 47618, 91363)], ["Die", "Menschen"]),
 "v095": ([B(292822, 292842), D("logo")], ["Und"]),
}

# ---------------------------------------------------------------- tiện ích
def norm(s):
    s = unicodedata.normalize("NFD", str(s))
    s = "".join(ch for ch in s if unicodedata.category(ch) != "Mn")
    return re.sub(r"[^a-z0-9ñ]+", " ", s.lower()).strip()

def wav_dur(path):
    with wave.open(str(ROOT / path)) as w:
        return w.getnframes() / w.getframerate()

def split_frac(cue, spec, dur):
    words = WORDS[cue]["words"]
    m = re.match(r"^(.*?)(?:#(\d+))?$", spec)
    phrase, occ = norm(m.group(1)).split(), int(m.group(2) or 1)
    flat = [(t, i) for i, w in enumerate(words) for t in norm(w["w"]).split()]
    found = 0
    for k in range(len(flat) - len(phrase) + 1):
        if all(flat[k + j][0] == p for j, p in enumerate(phrase)):
            found += 1
            if found == occ:
                return words[flat[k][1]]["s"] / dur
    problems.append(f"{cue}: không thấy từ cắt '{spec}' – words: {' '.join(w['w'] for w in words)}")
    return None

def photo_asset(pid):
    c = COMMONS.get(pid)
    if not c or not (ROOT / c["file"]).exists():
        sys.exit(f"✖ ảnh Commons '{pid}' chưa tải (fetch-commons.py)")
    return {"file": c["file"], "status": "ready", "kind": "photo", "credit": f"{c['credit']} · {c['license']}"}

# ---------------------------------------------------------------- dựng
assets, shots, src_by_cue = {}, [], {}
for s in v1["shots"]:
    ids = [x for x in s.get("sourceIds", []) if not x.startswith("credit")]
    if ids:
        src_by_cue.setdefault(s["cue"], [])
        src_by_cue[s["cue"]] += [x for x in ids if x not in src_by_cue[s["cue"]]]

voice = []
for v in v1["voice"]:
    voice.append({k: v[k] for k in ("id", "file", "status", "text", "direction", "gapAfter", "volume") if k in v})

seg_use = {}          # clipKey → [(index shot, từ, tới)]
problems, side_flip = [], [False]
t_cursor, n = LEAD, 0
cat_secs = {"broll": 0.0, "graphic": 0.0, "photo": 0.0}

def clip_len(key):
    if isinstance(key, str) and key.startswith("c:"):
        return COMMONS_CLIPS[key[2:]][2]
    f = ROOT / f"images/documentary/{EPID}/broll/px{key}.mp4"      # đã tải: dùng độ dài thật (ffprobe), Pixabay làm tròn giây
    if f.exists():
        if str(key) not in _DUR:
            try:
                out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(f)],
                                     capture_output=True, text=True, timeout=30).stdout.strip()
                _DUR[str(key)] = float(out)
            except Exception:
                _DUR[str(key)] = POOL[str(key)]["dur"]
        return _DUR[str(key)]
    return POOL[str(key)]["dur"]

_DUR = {}

def clip_asset(key):
    if isinstance(key, str) and key.startswith("c:"):
        f, credit, _, note = COMMONS_CLIPS[key[2:]]
        aid = "c-" + key[2:]
        assets.setdefault(aid, {"file": f, "status": "ready", "kind": "footage", "credit": credit})
        return aid
    p = POOL[str(key)]
    aid = f"v-px{key}"
    if aid not in assets:
        tags = [t.strip() for t in p["tags"].split(",") if t.strip()]
        assets[aid] = {"file": f"images/documentary/{EPID}/broll/px{key}.mp4", "status": "planned", "credit": f"{p['user']} · Pixabay",
                       "broll": {"query": tags[:3], "mustShow": NOTES.get(str(key), ""), "pixabay": int(key), "match": NOTES.get(str(key), "")}}
    return aid

def allocate(cands, idx, need, what):
    for key in cands:
        if str(key) not in POOL and not (isinstance(key, str) and key.startswith("c:")):
            problems.append(f"{what}: id {key} không có trong pool"); continue
        used = seg_use.get(key, [])
        if any(idx - u[0] < CS["minShotsApart"] for u in used) or len(used) >= CS["maxSegments"]:
            continue
        start = max([u[2] + CS["minGap"] + 0.4 for u in used], default=0.0)   # +0.4 s đệm: thời lượng đo bằng ffprobe có thể lệch chút
        if start + need <= clip_len(key) - 0.3:
            seg_use.setdefault(key, []).append((idx, start, start + need))
            return key, round(start, 2), None
        if not used and need > clip_len(key) - 0.3 and need <= clip_len(key) + 2:   # clip hơi ngắn: dùng rate chậm
            seg_use.setdefault(key, []).append((idx, 0, clip_len(key)))
            return key, 0.0, round((clip_len(key) - 0.15) / need, 3)
    problems.append(f"{what}: hết đoạn trống trong {list(cands)} (cần {need:.1f}s)")
    key = cands[0]
    return key, 0.0, None

cue_list = [v["id"] for v in voice]
for ci, cid in enumerate(cue_list):
    v = next(x for x in voice if x["id"] == cid)
    dur = wav_dur(v["file"])
    gap = v.get("gapAfter", GAP_DEF)
    plan, cuts = PLAN[cid]
    if len(cuts) != len(plan) - 1:
        sys.exit(f"✖ {cid}: {len(plan)} shot nhưng {len(cuts)} điểm cắt")
    fr = [split_frac(cid, c, dur) for c in cuts]
    fr = [0.0] + [round(x if x is not None else (i + 1) / len(plan), 4) for i, x in enumerate(fr)] + [1.0]
    if any(b <= a for a, b in zip(fr, fr[1:])):
        problems.append(f"{cid}: điểm cắt không tăng dần {fr} – words: {' '.join(w['w'] for w in WORDS[cid]['words'])}")
        fr = [round(i / len(plan), 4) for i in range(len(plan) + 1)]
    # shot B-roll dài > 8 s → tự tách đôi ở ranh giới từ gần giữa nhất (nửa sau ưu tiên ứng viên kế tiếp)
    plan = list(plan)
    words = WORDS[cid]["words"]
    k = 0
    while k < len(plan):
        a, b = fr[k], fr[k + 1]
        span = (b - a) * dur + (gap if b == 1.0 else 0)
        if plan[k]["t"] == "B" and span > 8.0:
            mid = (a + (b - a) / 2) * dur
            cand = [w["s"] / dur for w in words if a * dur + 2.5 < w["s"] < b * dur - 2.0]
            if cand:
                m = round(min(cand, key=lambda x: abs(x * dur - mid)), 4)
                ids = plan[k]["ids"]
                plan.insert(k + 1, {**plan[k], "ids": ids[1:] + ids[:1], "text": None})
                fr.insert(k + 1, m)
                continue
        k += 1
    c_start = t_cursor
    for k, sp in enumerate(plan):
        n += 1
        sid = f"s{n:03d}"
        a, b = fr[k], fr[k + 1]
        t0 = 0 if n == 1 else c_start + a * dur
        t1 = c_start + b * dur + ((gap + (OUTRO if ci == len(cue_list) - 1 else 0)) if b == 1.0 else 0)
        sdur = t1 - t0
        if sdur < 2.5: problems.append(f"{sid} ({cid}): chỉ dài {sdur:.2f}s – kiểm điểm cắt")
        sh = {"id": sid, "cue": cid, "range": [a, b]}
        typ = sp["t"]
        srcs = src_by_cue.get(cid, [])
        if typ == "B":
            key, cf, rt = allocate(sp["ids"], n, sdur, sid)
            sh.update({"kind": "clip", "asset": clip_asset(key), "motion": "hold"})
            if cf: sh["clipFrom"] = cf
            if rt: sh["rate"] = rt
            if isinstance(key, str): sh["showCredit"] = True
            if sp["text"]: sh["texts"] = [{"style": "lower", "text": sp["text"], "at": "s+0.6"}]
            cat = "broll"
        elif typ in ("P", "S", "C"):
            key, cf, rt = allocate(sp["bg"], n, sdur, sid)
            sh.update({"kind": "graphic", "bg": clip_asset(key)})
            if cf: sh["clipFrom"] = cf
            if rt: sh["rate"] = rt
            side_flip[0] = not side_flip[0]
            if typ == "P":
                assets.setdefault("p-" + sp["photo"], photo_asset(sp["photo"]))
                sh.update({"graphic": "wk-photo-card", "bgDim": 0.38, "media": {"photo": "p-" + sp["photo"]},
                           "params": {"kicker": sp["kicker"], "title": sp["title"], "side": sp["side"] or ("left" if side_flip[0] else "right")}})
                cat = "photo"
            elif typ == "S":
                prm = {"kicker": sp["kicker"], "value": sp["value"], "label": sp["label"], "side": sp["side"] or ("left" if side_flip[0] else "right")}
                if sp["bar"] is not None: prm.update({"bar": sp["bar"], "barLabel": sp["barLabel"]})
                if sp["at"]: prm["at"] = sp["at"]
                sh.update({"graphic": "wk-big-stat", "bgDim": 0.3, "params": prm})
                if srcs: sh["sourceIds"] = srcs
                cat = "graphic"
            else:
                sh.update({"graphic": "wk-chapter", "bgDim": 0.2, "chapterMark": sp["title"], "transition": "dip-black", "sfx": "soft-whoosh",
                           "params": {"kicker": f"KAPITEL {sp['n']}", "title": sp["title"], "subtitle": sp["subtitle"], "place": "WELTKOMPASS / ISLAND"}})
                cat = "broll"
        elif typ == "T":
            prm = {"name": sp["name"]}
            if sp["to"]: prm["to"] = sp["to"]
            prm.update(sp["kw"])
            sh.update({"kind": "graphic", "graphic": "wk-terrain-iceland", "transition": "atlas-dissolve", "params": prm})
            cat = "graphic"
        elif typ == "K":
            sh.update({"kind": "graphic", "graphic": "kinetic-atlas", "transition": "atlas-dissolve",
                       "params": {"heading": sp["heading"], "index": "WELTKOMPASS", "items": sp["items"], "variant": sp["variant"]}})
            if srcs: sh["sourceIds"] = srcs
            cat = "graphic"
        elif typ == "G":
            sh.update({"kind": "graphic", "graphic": sp["graphic"], "params": sp["params"]})
            if srcs: sh["sourceIds"] = srcs
            cat = "graphic"
        elif typ == "D":
            if sp["asset"] == "logo":
                assets.setdefault("logo", {"file": "brand/weltkompass/logo.png", "status": "ready", "kind": "graphic", "credit": "WeltKompass"})
                sh.update({"kind": "document", "asset": "logo", "transition": "dissolve-soft"})
            else:
                assets.setdefault("d-" + sp["asset"], photo_asset(sp["asset"]))
                sh.update({"kind": "document", "asset": "d-" + sp["asset"], "region": sp["region"], "highlight": "scan", "showCredit": True, "label": sp["label"]})
            cat = "graphic"
        elif typ == "TL":
            sh.update({"kind": "timeline", "items": sp["items"]})
            if srcs: sh["sourceIds"] = srcs
            cat = "graphic"
        cat_secs[cat] += sdur
        shots.append(sh)
    t_cursor = c_start + dur + gap

for aid, a in assets.items():   # độ dài tối thiểu cho shotlist
    pass

total = sum(cat_secs.values())
manifest = {
    "schemaVersion": "v1", "episodeId": EPID,
    "title": "Island: 45 Fakten über das Leben zwischen Feuer und Eis",
    "channelId": "weltkompass", "styleVersion": "v2", "language": "de-DE", "format": "landscape", "fps": 30,
    "notes": "Dựng lại tập 1 theo v2 (B-roll trước). Sinh bởi tools/build-manifest.py – sửa kế hoạch ở đó. VO và words.json dùng chung với tập 1 (scripts/documentary/iceland-45-fakten).",
    "words": "scripts/documentary/iceland-45-fakten/words.json",
    "voiceDirection": v1.get("voiceDirection"),
    "assets": dict(sorted(assets.items())),
    "sources": v1["sources"],
    "voice": voice,
    "shots": shots,
    "music": v1["music"],
    "captions": {"mode": "none"},
}
(EP / "episode.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=1), encoding="utf-8")
px = [k for k in seg_use if not isinstance(k, str)]
print(f"✔ episode.json: {len(shots)} shot · {len(voice)} cue · {total:.1f}s")
print("  tỉ lệ: " + " · ".join(f"{k} {v / total * 100:.1f}%" for k, v in cat_secs.items()))
print(f"  B-roll Pixabay: {len(px)} clip ({sum(len(seg_use[k]) for k in px)} đoạn) · clip Commons: {len([k for k in seg_use if isinstance(k, str)])} · ảnh Commons: {len([a for a in assets if a.startswith(('p-', 'd-'))])}")
for p in problems:
    print("  ! " + p)
