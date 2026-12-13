# v15: Indonesian text normalizer for Pocket TTS (numbers, units, symbols -> spoken words). Display text is unchanged.
import re
ONES = ["nol","satu","dua","tiga","empat","lima","enam","tujuh","delapan","sembilan","sepuluh","sebelas"]
def terbilang(n):
    n = int(n)
    if n < 12: return ONES[n]
    if n < 20: return ONES[n-10] + " belas"
    if n < 100: return ONES[n//10] + " puluh" + ("" if n%10==0 else " " + ONES[n%10])
    if n < 200: return "seratus" + ("" if n==100 else " " + terbilang(n-100))
    if n < 1000: return ONES[n//100] + " ratus" + ("" if n%100==0 else " " + terbilang(n%100))
    if n < 2000: return "seribu" + ("" if n==1000 else " " + terbilang(n-1000))
    if n < 10**6: return terbilang(n//1000) + " ribu" + ("" if n%1000==0 else " " + terbilang(n%1000))
    if n < 10**9: return terbilang(n//10**6) + " juta" + ("" if n%10**6==0 else " " + terbilang(n%10**6))
    return terbilang(n//10**9) + " miliar" + ("" if n%10**9==0 else " " + terbilang(n%10**9))
def numword(s):
    s = s.replace(".", "")
    if "," in s:
        a, b = s.split(",", 1)
        return terbilang(a or 0) + " koma " + " ".join(ONES[int(d)] for d in b)
    return terbilang(s)
NUM = r"\d{1,3}(?:\.\d{3})+(?:,\d+)?|\d+(?:,\d+)?"
UNITS = [("°C","derajat Celsius"),("°F","derajat Fahrenheit"),("°","derajat"),("%","persen"),("mg/dL","miligram per desiliter"),("km/jam","kilometer per jam"),("km/h","kilometer per jam"),("m/s","meter per detik"),
  ("mm²","milimeter persegi"),("cm²","sentimeter persegi"),("m²","meter persegi"),("m³","meter kubik"),("µm","mikrometer"),("μm","mikrometer"),("mmHg","milimeter air raksa"),("mAh","miliampere jam"),
  ("kWh","kilowatt jam"),("kW","kilowatt"),("MHz","megahertz"),("GHz","gigahertz"),("kHz","kilohertz"),("Hz","hertz"),("mm","milimeter"),("cm","sentimeter"),("km","kilometer"),("kg","kilogram"),("mg","miligram"),("ml","mililiter"),("mL","mililiter"),
  ("dB","desibel"),("rpm","putaran per menit"),("kPa","kilopascal"),("MPa","megapascal"),("psi","psi"),("bar","bar"),("mA","miliampere"),("A","ampere"),("V","volt"),("W","watt"),("g","gram"),("L","liter"),("m","meter"),("s","detik"),("nm","nanometer"),("lm","lumen"),("K","kelvin"),("N","newton"),("J","joule"),("ms","milidetik")]
UNITS.sort(key=lambda u: -len(u[0]))
UNIT_RE = "|".join(re.escape(u[0]) for u in UNITS)
UMAP = dict(UNITS)
def norm(t):
    t = t.replace("CO₂","CO dua").replace("H₂O","H dua O").replace("PM2.5","PM dua koma lima").replace("PM2,5","PM dua koma lima")
    t = re.sub(r"No\.\s?(\d+)", lambda m: "nomor " + terbilang(m.group(1)), t)
    t = t.replace("❄️", "salju").replace("❄", "salju").replace("🌤️", "matahari").replace("🌤", "matahari").replace("🔥", "api").replace("→", " menjadi ")
    t = re.sub(r"[\u2600-\u27BF\U0001F300-\U0001FAFF\uFE0F•]+", " ", t)
    t = re.sub(r"(\d)\s*[–-]\s*(\d)", r"\1 sampai \2", t)
    t = re.sub(r"(\d+)/(\d+)", lambda m: {"1/2":"setengah","1/4":"seperempat","3/4":"tiga perempat"}.get(m.group(0), terbilang(m.group(1)) + " per " + terbilang(m.group(2))), t)
    t = re.sub(r"(\d+):(\d+)", lambda m: terbilang(m.group(1)) + " banding " + terbilang(m.group(2)), t)
    t = re.sub(r"~\s*", "sekitar ", t).replace("≈", "sekitar").replace("±", "plus minus")
    t = re.sub(r"(" + NUM + r")\s*×", lambda m: m.group(1) + " kali", t)
    t = re.sub(r"(" + NUM + r")-an\b", lambda m: numword(m.group(1)) + "an", t)
    t = re.sub(r"(" + NUM + r")\s?(" + UNIT_RE + r")(?![A-Za-z])", lambda m: m.group(1) + " " + UMAP[m.group(2)], t)
    t = re.sub(r"(?<=\s)°C\b|°C", " derajat Celsius", t).replace("°", " derajat").replace("%", " persen")
    t = re.sub(r"([A-Za-z])(\d+)", lambda m: m.group(1) + " " + numword(m.group(2)), t)
    t = re.sub(NUM, lambda m: numword(m.group(0)), t)
    t = t.replace(" = ", " sama dengan ").replace("=", " sama dengan ").replace("&", "dan")
    t = re.sub(r"(?<=[A-Za-z])\s*/\s*(?=[A-Za-z])", " atau ", t)
    t = t.replace("m³", "meter kubik").replace("m²", "meter persegi")
    t = re.sub(r"\s*[—–]\s*", ", ", t)
    t = t.replace('"', "").replace("“","").replace("”","").replace("(", ", ").replace(")", ", ")
    t = re.sub(r"\s*,\s*(,\s*)+", ", ", t); t = re.sub(r",\s*([.;!?:])", r"\1", t); t = re.sub(r"^\s*,\s*", "", t)
    t = re.sub(r"\s+", " ", t).strip(); t = re.sub(r"\s+([,.;:!?])", r"\1", t)
    if t and t[-1] not in ".!?": t = t.rstrip(";:,") + "."
    return t
if __name__ == "__main__":
    import json, sys
    J = json.load(open(sys.argv[1]))
    seen = 0
    for j in J:
        for s in j["segs"]:
            if re.search(r"[^A-Za-zÀ-ÿ\s.,'!?;:()\-]", s):
                n = norm(s)
                if seen < int(sys.argv[2]): print("  ", s, "\n=>", n)
                seen += 1
                if re.search(r"[^A-Za-zÀ-ÿ\s.,'!?;:\-]", n): print("LEFT:", n)
    print("changed", seen)
