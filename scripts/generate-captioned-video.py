#!/usr/bin/env python3
"""Build the captioned welcome video, poster, and WebVTT files.

    python3 scripts/generate-captioned-video.py

Needs edge-tts, ffmpeg, ffprobe, and Google Chrome. The English narration uses
the same voice and calm rate as the site read-aloud clips:
en-US-AvaMultilingualNeural at -4%.

Caption times come from the measured length of each spoken cue, after the
generator trims only the extra silence edge-tts leaves at the ends.
"""

from __future__ import annotations

import asyncio
import json
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public" / "video"
WORK = ROOT / "tmp" / "captioned-video"
VOICE = "en-US-AvaMultilingualNeural"
RATE = "-4%"
WIDTH = 1280
HEIGHT = 720
FPS = 30
CUE_GAP = 0.16
CARD_GAP = 0.52
CROSSFADE = 0.42
LEAD_IN = 0.28
TAIL = 0.45
LOCALES = ("en", "es", "zh", "hi", "ar", "pt", "fr", "ja")

# Each cue is one spoken English line. Other locales translate that same line.
# Card breaks follow the five on-screen cards.
CARDS = [
    {
        "title": "Welcome to Quantum-Safe Switch",
        "body": (
            "A free, read-only guide for everyday people on Base and Ethereum. "
            "It never connects to your wallet, never tracks you, and never asks "
            "for a seed phrase or private key."
        ),
        "cues": [0, 1, 2, 3],
    },
    {
        "title": "Exposed does not mean broken",
        "body": (
            'If your address shows as "exposed," it simply means your public key '
            "is visible onchain. Today's wallets still work normally, and you do "
            "not need to rush."
        ),
        "cues": [4, 5, 6, 7, 8],
    },
    {
        "title": "What is planned next",
        "body": (
            "Ethereum is planning an upgrade called Hegotá, aimed at early 2027 "
            "and not live yet. The goal is to let you keep your exact same wallet "
            "address and switch to a stronger quantum-resistant lock in one single step."
        ),
        "cues": [9, 10, 11, 12, 13],
    },
    {
        "title": "Stay calm and verify",
        "body": (
            'Nobody legitimate will message you to "upgrade" your wallet or ask '
            'for your recovery words. Use the built-in "Check a link," "Verify a message," '
            'and "Field guide" tools anytime. Everything stays on your device.'
        ),
        "cues": [14, 15, 16, 17, 18],
    },
    {
        "title": "Take your time",
        "body": (
            "Never paste a seed phrase or private key anywhere. "
            "Come back whenever you want a calm check."
        ),
        "cues": [19, 20, 21],
    },
]

# Spoken English, and the caption shown for that cue in every locale.
# Captions stay to one or two short lines.
CUES: list[dict[str, str]] = [
    {
        "en": "Welcome to Quantum-Safe Switch",
        "es": "Te damos la bienvenida a Quantum-Safe Switch",
        "zh": "欢迎来到 Quantum-Safe Switch",
        "hi": "Quantum-Safe Switch में आपका स्वागत है",
        "ar": "أهلاً بك في Quantum-Safe Switch",
        "pt": "Boas-vindas ao Quantum-Safe Switch",
        "fr": "Bienvenue sur Quantum-Safe Switch",
        "ja": "Quantum-Safe Switch へようこそ",
    },
    {
        "en": "A free, read-only guide\nfor everyday people on Base and Ethereum.",
        "es": "Una guía gratuita, de solo lectura,\npara la gente de todos los días en Base y Ethereum.",
        "zh": "一份免费、只查看的指南，\n写给 Base 和 Ethereum 上的普通人。",
        "hi": "Base और Ethereum पर आम लोगों के लिए\nएक मुफ़्त, सिर्फ़ पढ़ने वाली गाइड।",
        "ar": "دليل مجاني للقراءة فقط\nللناس العاديين على Base وEthereum.",
        "pt": "Um guia gratuito, só de leitura,\npara pessoas comuns na Base e no Ethereum.",
        "fr": "Un guide gratuit, en lecture seule,\npour tout le monde sur Base et Ethereum.",
        "ja": "Base と Ethereum を使うふつうの人のための、\n無料で、見るだけの案内です。",
    },
    {
        "en": "It never connects to your wallet,\nnever tracks you,",
        "es": "Nunca se conecta a tu billetera,\nnunca te rastrea,",
        "zh": "它从不连接你的钱包，\n也从不跟踪你，",
        "hi": "यह आपके वॉलेट से कभी नहीं जुड़ती,\nआपको कभी ट्रैक नहीं करती,",
        "ar": "لا يتصل أبداً بمحفظتك،\nولا يتتبعك أبداً،",
        "pt": "Ele nunca se conecta à sua carteira,\nnunca rastreia você,",
        "fr": "Il ne se connecte jamais à votre portefeuille,\nil ne vous suit jamais,",
        "ja": "ウォレットにはつながりません。\nあなたを追跡することもありません。",
    },
    {
        "en": "and never asks for a seed phrase\nor private key.",
        "es": "y nunca pide una frase de recuperación\nni una clave privada.",
        "zh": "也永远不会向你要助记词\n或私钥。",
        "hi": "और कभी सीड फ्रेज़\nया प्राइवेट की नहीं माँगती।",
        "ar": "ولا يطلب أبداً عبارة الاسترداد\nأو المفتاح الخاص.",
        "pt": "e nunca pede uma frase de recuperação\nou uma chave privada.",
        "fr": "et il ne demande jamais une phrase secrète de récupération\nni une clé privée.",
        "ja": "シードフレーズや秘密鍵を\n求めることもありません。",
    },
    {
        "en": "Exposed does not mean broken",
        "es": "Visible no significa en peligro",
        "zh": "能被看到，并不等于有危险。",
        "hi": "दिखाई देना ख़तरे में होना नहीं है।",
        "ar": "الظهور لا يعني الخطر",
        "pt": "Visível não significa em perigo.",
        "fr": "Visible ne veut pas dire en danger.",
        "ja": "見えていても危険ではありません",
    },
    {
        "en": 'If your address shows as "exposed,"',
        "es": "Si tu dirección aparece como «expuesta»,",
        "zh": "如果你的地址显示为“已露出”，",
        "hi": "अगर आपका पता “दिख रहा है” बताए,",
        "ar": "إذا ظهر عنوانك على أنه «ظاهر»،",
        "pt": "Se o seu endereço aparecer como “visível”,",
        "fr": "Si votre adresse apparaît comme «\u00a0visible\u00a0»,",
        "ja": "アドレスが「見えている」と出ても、",
    },
    {
        "en": "it simply means your public key\nis visible onchain.",
        "es": "solo significa que tu clave pública\nya se puede ver en la cadena.",
        "zh": "这只是说，你的公钥\n已经能在链上被看到。",
        "hi": "इसका मतलब सिर्फ़ यह है कि आपकी सार्वजनिक चाबी\nचेन पर दिख रही है।",
        "ar": "فهذا يعني فقط أن مفتاحك العام\nظاهر على السلسلة.",
        "pt": "isso só quer dizer que sua chave pública\njá pode ser vista na rede.",
        "fr": "cela veut seulement dire que votre clé publique\nest visible sur la chaîne.",
        "ja": "公開鍵がチェーン上で\n見えている、というだけです。",
    },
    {
        "en": "Today's wallets still work normally,",
        "es": "Las billeteras de hoy siguen funcionando con normalidad,",
        "zh": "今天的钱包仍然照常可用，",
        "hi": "आज के वॉलेट अब भी सामान्य रूप से काम करते हैं,",
        "ar": "محافظ اليوم ما تزال تعمل كالمعتاد،",
        "pt": "As carteiras de hoje ainda funcionam normalmente,",
        "fr": "Les portefeuilles d'aujourd'hui fonctionnent encore normalement,",
        "ja": "今のウォレットは、これまでどおり使えます。",
    },
    {
        "en": "and you do not need to rush.",
        "es": "y no hace falta que te apresures.",
        "zh": "你不用着急。",
        "hi": "और आपको जल्दी करने की ज़रूरत नहीं है।",
        "ar": "ولا داعي للاستعجال.",
        "pt": "e você não precisa ter pressa.",
        "fr": "et vous n'avez pas besoin de vous presser.",
        "ja": "急ぐ必要はありません。",
    },
    {
        "en": "What is planned next",
        "es": "Qué está previsto después",
        "zh": "接下来的计划",
        "hi": "आगे क्या योजना है",
        "ar": "ما المخطط بعد ذلك",
        "pt": "O que está planejado a seguir",
        "fr": "Ce qui est prévu ensuite",
        "ja": "この先の予定",
    },
    {
        "en": "Ethereum is planning an upgrade called Hegotá,",
        "es": "Ethereum está preparando una actualización llamada Hegotá,",
        "zh": "Ethereum 正在计划一次升级，名叫 Hegotá，",
        "hi": "Ethereum एक अपडेट की योजना बना रहा है, जिसका नाम Hegotá है,",
        "ar": "تخطط Ethereum لترقية اسمها Hegotá،",
        "pt": "O Ethereum está planejando uma atualização chamada Hegotá,",
        "fr": "Ethereum prépare une mise à jour appelée Hegotá,",
        "ja": "Ethereum は Hegotá という更新を計画しています。",
    },
    {
        "en": "aimed at early 2027 and not live yet.",
        "es": "pensada para principios de 2027 y todavía no activa.",
        "zh": "目标是 2027 年初，现在还没有上线。",
        "hi": "लक्ष्य 2027 की शुरुआत है, और यह अभी चालू नहीं है।",
        "ar": "وهدفها أوائل 2027، وهي غير مفعّلة بعد.",
        "pt": "pensada para o começo de 2027 e ainda não ativa.",
        "fr": "visée pour le début de 2027 et pas encore en service.",
        "ja": "目標は 2027 年の初めごろで、まだ動いていません。",
    },
    {
        "en": "The goal is to let you keep\nyour exact same wallet address",
        "es": "La idea es que puedas conservar\nexactamente la misma dirección de tu billetera",
        "zh": "目标是让你保留\n完全相同的钱包地址，",
        "hi": "लक्ष्य यह है कि आप अपने वॉलेट का\nठीक वही पता रख सकें",
        "ar": "الهدف أن تستطيع الإبقاء\nعلى عنوان محفظتك نفسه تماماً",
        "pt": "A ideia é que você possa manter\nexatamente o mesmo endereço da carteira",
        "fr": "Le but est que vous puissiez garder\nexactement la même adresse de portefeuille",
        "ja": "目指しているのは、まったく同じ\nウォレットのアドレスを残したまま、",
    },
    {
        "en": "and switch to a stronger quantum-resistant lock\nin one single step.",
        "es": "y pasar a un candado más fuerte, resistente a las computadoras cuánticas,\nen un solo paso.",
        "zh": "并在一个步骤里换成更强的、\n能挡住量子计算机的锁。",
        "hi": "और एक ही कदम में एक मज़बूत,\nक्वांटम कंप्यूटर रोकने वाले ताले पर बदल सकें।",
        "ar": "والانتقال إلى قفل أقوى يقاوم الحواسيب الكمومية\nفي خطوة واحدة.",
        "pt": "e passar para um cadeado mais forte,\nresistente a computadores quânticos, em um único passo.",
        "fr": "et passer à un verrou plus solide,\nrésistant aux ordinateurs quantiques, en une seule étape.",
        "ja": "一つの手順で、量子コンピューターに強い錠へ\n切り替えられることです。",
    },
    {
        "en": "Stay calm and verify",
        "es": "Mantén la calma y comprueba",
        "zh": "保持平静，并且核对",
        "hi": "शांत रहें और जाँचें",
        "ar": "ابق هادئاً وتحقق",
        "pt": "Mantenha a calma e confira",
        "fr": "Restez calme et vérifiez",
        "ja": "落ち着いて、確かめてください",
    },
    {
        "en": 'Nobody legitimate will message you\nto "upgrade" your wallet',
        "es": "Nadie de verdad te escribirá\npara «actualizar» tu billetera",
        "zh": "靠谱的人不会发消息\n叫你“升级”钱包，",
        "hi": "कोई भी असली व्यक्ति आपको संदेश भेजकर\nवॉलेट “अपडेट” करने को नहीं कहेगा",
        "ar": "لن يراسلك أي شخص حقيقي\nلكي «ترقّي» محفظتك",
        "pt": "Ninguém de verdade vai mandar mensagem\npara você “atualizar” a carteira",
        "fr": "Personne de confiance ne vous écrira\npour «\u00a0mettre à jour\u00a0» votre portefeuille",
        "ja": "正当な相手がメッセージを送って、\nウォレットを「更新」しろとは言いません。",
    },
    {
        "en": "or ask for your recovery words.",
        "es": "ni te pedirá tu frase de recuperación.",
        "zh": "也不会向你要助记词。",
        "hi": "या आपसे सीड फ्रेज़ नहीं माँगेगा।",
        "ar": "أو يطلب عبارة الاسترداد.",
        "pt": "nem pedir sua frase de recuperação.",
        "fr": "ni vous demander votre phrase secrète de récupération.",
        "ja": "シードフレーズを求めることもありません。",
    },
    {
        "en": 'Use "Check a link," "Verify a message,"\nand "Field guide" anytime.',
        "es": "Usa «Revisar un enlace», «¿De verdad son ellos?»\ny «Guía de campo» cuando quieras.",
        "zh": "你可以随时使用「检查链接」、「真的是他们吗？」\n和「实用指南」。",
        "hi": '"लिंक जाँचें," "क्या यह सच में वे हैं?,"\nऔर "फ़ील्ड गाइड" कभी भी इस्तेमाल करें।',
        "ar": "استخدم «افحص رابطاً»، و«هل هذا حقاً هم؟»،\nو«الدليل الميداني» متى شئت.",
        "pt": "Use “Conferir um link,” “São mesmo eles?,”\ne “Guia de campo” quando quiser.",
        "fr": "Utilisez «\u00a0Vérifier un lien\u00a0», «\u00a0Est-ce vraiment eux\u00a0?\u00a0»,\net «\u00a0Guide pratique\u00a0» quand vous voulez.",
        "ja": "「リンクを確かめる」、「メッセージを確かめる」、\n「フィールドガイド」は、いつでも使えます。",
    },
    {
        "en": "Everything stays on your device.",
        "es": "Todo se queda en tu dispositivo.",
        "zh": "一切都留在你的设备上。",
        "hi": "सब कुछ आपके डिवाइस पर ही रहता है।",
        "ar": "كل شيء يبقى على جهازك.",
        "pt": "Tudo fica no seu aparelho.",
        "fr": "Tout reste sur votre appareil.",
        "ja": "すべてはあなたの端末の中だけです。",
    },
    {
        "en": "Take your time",
        "es": "Tómate tu tiempo",
        "zh": "慢慢来",
        "hi": "अपना समय लें",
        "ar": "خذ وقتك",
        "pt": "Vá com calma",
        "fr": "Prenez votre temps",
        "ja": "急がなくて大丈夫です",
    },
    {
        "en": "Never paste a seed phrase\nor private key anywhere.",
        "es": "Nunca pegues una frase de recuperación\nni una clave privada en ningún sitio.",
        "zh": "永远不要把助记词或私钥\n粘贴到任何地方。",
        "hi": "सीड फ्रेज़ या प्राइवेट की\nकहीं भी कभी न चिपकाएँ।",
        "ar": "لا تلصق أبداً عبارة الاسترداد\nأو المفتاح الخاص في أي مكان.",
        "pt": "Nunca cole uma frase de recuperação\nou uma chave privada em lugar nenhum.",
        "fr": "Ne collez jamais une phrase secrète de récupération\nni une clé privée où que ce soit.",
        "ja": "シードフレーズや秘密鍵を、\nどこにも貼り付けないでください。",
    },
    {
        "en": "Come back whenever you want a calm check.",
        "es": "Vuelve cuando quieras una comprobación con calma.",
        "zh": "想慢慢查看的时候，随时再来。",
        "hi": "जब भी शांति से जाँच करनी हो, वापस आइए।",
        "ar": "عد متى شئت لفحص هادئ.",
        "pt": "Volte quando quiser uma conferência com calma.",
        "fr": "Revenez quand vous voulez une vérification au calme.",
        "ja": "落ち着いて確かめたいときに、また来てください。",
    },
]

# The spoken line drops caption line breaks. A few cues are spoken as one sentence.
SPOKEN = [
    "Welcome to Quantum-Safe Switch.",
    "A free, read-only guide for everyday people on Base and Ethereum.",
    "It never connects to your wallet, never tracks you,",
    "and never asks for a seed phrase or private key.",
    "Exposed does not mean broken.",
    'If your address shows as "exposed,"',
    "it simply means your public key is visible onchain.",
    "Today's wallets still work normally,",
    "and you do not need to rush.",
    "What is planned next.",
    "Ethereum is planning an upgrade called Hegotá,",
    "aimed at early 2027 and not live yet.",
    "The goal is to let you keep your exact same wallet address",
    "and switch to a stronger quantum-resistant lock in one single step.",
    "Stay calm and verify.",
    'Nobody legitimate will message you to "upgrade" your wallet',
    "or ask for your recovery words.",
    'Use the built-in "Check a link," "Verify a message," and "Field guide" tools anytime.',
    "Everything stays on your device.",
    "Take your time.",
    "Never paste a seed phrase or private key anywhere.",
    "Come back whenever you want a calm check.",
]


def run(cmd: list[str]) -> None:
    quiet = cmd[:]
    if quiet and quiet[0] == "ffmpeg" and "-loglevel" not in quiet:
        quiet[1:1] = ["-hide_banner", "-loglevel", "error"]
    subprocess.run(quiet, check=True)


def probe_duration(path: Path) -> float:
    out = subprocess.check_output(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=nw=1:nk=1",
            str(path),
        ],
        text=True,
    )
    return float(out.strip())


def speak(text: str, dest: Path) -> None:
    import edge_tts

    async def _save() -> None:
        comm = edge_tts.Communicate(text, VOICE, rate=RATE)
        await comm.save(str(dest))

    asyncio.run(_save())


def trim_to_wav(src: Path, dest: Path) -> float:
    # Keep a short pad so words are not clipped, and drop the long TTS tail.
    run(
        [
            "ffmpeg",
            "-y",
            "-i",
            str(src),
            "-af",
            "silenceremove=start_periods=1:start_duration=0.02:start_threshold=-42dB:start_silence=0.04,"
            "areverse,"
            "silenceremove=start_periods=1:start_duration=0.02:start_threshold=-42dB:start_silence=0.06,"
            "areverse",
            "-ac",
            "1",
            "-ar",
            "24000",
            str(dest),
        ]
    )
    return probe_duration(dest)


def write_silence(path: Path, seconds: float) -> None:
    run(
        [
            "ffmpeg",
            "-y",
            "-f",
            "lavfi",
            "-i",
            "anullsrc=r=24000:cl=mono",
            "-t",
            f"{seconds:.3f}",
            "-ac",
            "1",
            "-ar",
            "24000",
            str(path),
        ]
    )


def stamp(seconds: float) -> str:
    if seconds < 0:
        seconds = 0
    ms = int(round(seconds * 1000))
    hours, rem = divmod(ms, 3_600_000)
    minutes, rem = divmod(rem, 60_000)
    secs, millis = divmod(rem, 1000)
    return f"{hours:02d}:{minutes:02d}:{secs:02d}.{millis:03d}"


BG = (244, 247, 251)
# Captions and player controls sit in the bottom band. Card art must end above this line.
CARD_BOTTOM_MAX = 440


def flatten_card(png: Path) -> None:
    """Paint the screenshot onto a fresh opaque canvas so no alpha or leftover pixels remain."""
    from PIL import Image

    src = Image.open(png).convert("RGBA")
    canvas = Image.new("RGB", (WIDTH, HEIGHT), BG)
    canvas.paste(src, mask=src.split()[-1])
    canvas.save(png, format="PNG")


def content_bottom(png: Path) -> int:
    from PIL import Image

    image = Image.open(png).convert("RGB")
    pixels = image.load()
    bottom = 0
    for y in range(HEIGHT):
        for x in range(WIDTH):
            red, green, blue = pixels[x, y]
            if abs(red - BG[0]) + abs(green - BG[1]) + abs(blue - BG[2]) > 18:
                bottom = y
    return bottom


def chrome_shot(html: Path, png: Path) -> None:
    chrome = shutil.which("google-chrome") or "/usr/local/bin/google-chrome"
    # A private profile keeps this screenshot from attaching to the desktop Chrome
    # session, which otherwise writes the PNG and then never exits.
    profile = WORK / "chrome-profile"
    profile.mkdir(parents=True, exist_ok=True)
    if png.exists():
        png.unlink()
    proc = subprocess.Popen(
        [
            chrome,
            "--headless=new",
            "--no-sandbox",
            "--disable-gpu",
            "--hide-scrollbars",
            "--force-device-scale-factor=1",
            f"--user-data-dir={profile}",
            f"--window-size={WIDTH},{HEIGHT}",
            f"--screenshot={png}",
            html.resolve().as_uri(),
        ],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    try:
        proc.wait(timeout=20)
    except subprocess.TimeoutExpired:
        proc.kill()
        proc.wait(timeout=5)
    if not png.exists() or png.stat().st_size < 1000:
        raise SystemExit(f"card screenshot failed: {png}")


def card_html(index: int, title: str, body: str) -> str:
    font_dir = (ROOT / "node_modules" / "@fontsource" / "nunito" / "files").resolve().as_uri()
    toad = (ROOT / "public" / "brand" / "toad.svg").resolve().as_uri()
    # Slightly smaller body on the two longest cards so every line stays inside the frame.
    body_size = 26 if index in (2, 3) else 30
    title_size = 40 if len(title) > 28 else 46
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<style>
@font-face {{
  font-family: Nunito;
  font-weight: 500;
  src: url("{font_dir}/nunito-latin-500-normal.woff2") format("woff2");
}}
@font-face {{
  font-family: Nunito;
  font-weight: 700;
  src: url("{font_dir}/nunito-latin-700-normal.woff2") format("woff2");
}}
html, body {{
  margin: 0;
  width: {WIDTH}px;
  height: {HEIGHT}px;
  overflow: hidden;
  background: #f4f7fb;
}}
.frame {{
  box-sizing: border-box;
  width: {WIDTH}px;
  height: {HEIGHT}px;
  padding: 48px 64px 280px;
  display: flex;
  align-items: flex-start;
  gap: 28px;
  background: #f4f7fb;
}}
.toad {{
  width: 156px;
  height: 156px;
  flex: 0 0 156px;
  margin-top: 18px;
}}
.panel {{
  box-sizing: border-box;
  flex: 1;
  min-width: 0;
  background: #ffffff;
  border: 3px solid #c9e4f6;
  border-radius: 24px;
  padding: 24px 32px 26px;
}}
h1 {{
  margin: 0 0 14px;
  font-family: Nunito, sans-serif;
  font-weight: 700;
  font-size: {title_size}px;
  line-height: 1.15;
  color: #12142c;
}}
p {{
  margin: 0;
  font-family: Nunito, sans-serif;
  font-weight: 500;
  font-size: {body_size}px;
  line-height: 1.34;
  color: #12142c;
}}
.kicker {{
  margin: 0 0 8px;
  font-family: Nunito, sans-serif;
  font-weight: 700;
  font-size: 20px;
  letter-spacing: 0.02em;
  color: #164e86;
}}
</style>
</head>
<body>
  <div class="frame">
    <img class="toad" src="{toad}" alt="">
    <div class="panel">
      <p class="kicker">Quantum-Safe Switch</p>
      <h1>{title}</h1>
      <p>{body}</p>
    </div>
  </div>
</body>
</html>
"""


def write_vtt(locale: str, cues: list[tuple[float, float, str]]) -> None:
    lines = ["WEBVTT", ""]
    for start, end, text in cues:
        shown = text
        if locale == "ar":
            shown = "\n".join("\u200f" + line for line in text.split("\n"))
        lines.append(f"{stamp(start)} --> {stamp(end)}")
        lines.append(shown)
        lines.append("")
    (OUT / f"intro-{locale}.vtt").write_text("\n".join(lines), encoding="utf-8")


def main() -> int:
    if len(CUES) != len(SPOKEN):
        raise SystemExit("cue text and spoken lines are out of step")
    OUT.mkdir(parents=True, exist_ok=True)
    WORK.mkdir(parents=True, exist_ok=True)

    cue_wavs: list[Path] = []
    cue_durs: list[float] = []
    for index, line in enumerate(SPOKEN):
        mp3 = WORK / f"cue-{index:02d}.mp3"
        wav = WORK / f"cue-{index:02d}.wav"
        stamp_path = WORK / f"cue-{index:02d}.txt"
        if wav.exists() and stamp_path.exists() and stamp_path.read_text(encoding="utf-8") == line:
            print(f"reusing {index + 1}/{len(SPOKEN)}", flush=True)
        else:
            print(f"speaking {index + 1}/{len(SPOKEN)}", flush=True)
            speak(line, mp3)
            trim_to_wav(mp3, wav)
            stamp_path.write_text(line, encoding="utf-8")
        cue_durs.append(probe_duration(wav))
        cue_wavs.append(wav)

    # Build the narration timeline from the measured cue lengths.
    timeline: list[tuple[float, float]] = []
    cursor = LEAD_IN
    card_starts: list[float] = []
    card_speech_end: list[float] = []
    cue_to_card = {}
    for card_index, card in enumerate(CARDS):
        for cue_index in card["cues"]:
            cue_to_card[cue_index] = card_index

    for index, duration in enumerate(cue_durs):
        if index == 0 or cue_to_card[index] != cue_to_card[index - 1]:
            if index:
                cursor += CARD_GAP - CUE_GAP
            card_starts.append(cursor)
        start = cursor
        end = cursor + duration
        timeline.append((start, end))
        cursor = end + CUE_GAP
        if index == len(cue_durs) - 1 or cue_to_card[index] != cue_to_card[index + 1]:
            card_speech_end.append(end)

    audio_end = timeline[-1][1] + TAIL

    # Concatenate lead-in, cues, and the measured gaps.
    parts: list[Path] = []
    lead = WORK / "lead.wav"
    write_silence(lead, LEAD_IN)
    parts.append(lead)
    gap_cue = WORK / "gap-cue.wav"
    gap_card = WORK / "gap-card.wav"
    write_silence(gap_cue, CUE_GAP)
    write_silence(gap_card, CARD_GAP)
    for index, wav in enumerate(cue_wavs):
        parts.append(wav)
        if index == len(cue_wavs) - 1:
            break
        same_card = cue_to_card[index] == cue_to_card[index + 1]
        parts.append(gap_cue if same_card else gap_card)
    tail = WORK / "tail.wav"
    write_silence(tail, TAIL)
    parts.append(tail)

    concat_list = WORK / "audio.txt"
    concat_list.write_text("".join(f"file '{part}'\n" for part in parts), encoding="utf-8")
    narration = WORK / "narration.wav"
    run(
        [
            "ffmpeg",
            "-y",
            "-f",
            "concat",
            "-safe",
            "0",
            "-i",
            str(concat_list),
            "-c",
            "copy",
            str(narration),
        ]
    )
    measured_audio = probe_duration(narration)
    if abs(measured_audio - audio_end) > 0.08:
        print(f"audio duration {measured_audio:.3f} vs timeline {audio_end:.3f}", file=sys.stderr)

    card_pngs: list[Path] = []
    for index, card in enumerate(CARDS):
        html = WORK / f"card-{index + 1}.html"
        png = WORK / f"card-{index + 1}.png"
        html.write_text(card_html(index, card["title"], card["body"]), encoding="utf-8")
        chrome_shot(html, png)
        flatten_card(png)
        bottom = content_bottom(png)
        if bottom > CARD_BOTTOM_MAX:
            raise SystemExit(f"card {index + 1} reaches y={bottom}, past the caption safe zone")
        card_pngs.append(png)

    shutil.copyfile(card_pngs[0], OUT / "intro-poster.png")

    # Card 1 is on screen from the first frame, including the short lead-in.
    # Each card fades out to the plain background, then the next card fades in
    # on its own opaque canvas. The two cards never share the frame, so no
    # earlier text can remain behind the next card.
    visual_starts = [0.0, *card_starts[1:]]
    half = CROSSFADE / 2
    clip_paths: list[Path] = []
    for index, png in enumerate(card_pngs):
        if index == len(card_pngs) - 1:
            # Include the fade-in that starts just before this card's first line.
            hold = measured_audio - visual_starts[index] + (half if index else 0)
        elif index == 0:
            hold = visual_starts[1] - visual_starts[0] - half
        else:
            hold = visual_starts[index + 1] - visual_starts[index]
        clip = WORK / f"clip-{index + 1}.mp4"
        fade_out = index < len(card_pngs) - 1
        fade_in = index > 0
        filters = ["format=yuv420p"]
        if fade_in:
            filters.append(f"fade=t=in:st=0:d={half:.2f}:color=0xf4f7fb")
        if fade_out:
            filters.append(f"fade=t=out:st={max(hold - half, 0):.3f}:d={half:.2f}:color=0xf4f7fb")
        run(
            [
                "ffmpeg",
                "-y",
                "-loop",
                "1",
                "-i",
                str(png),
                "-t",
                f"{hold:.3f}",
                "-r",
                str(FPS),
                "-vf",
                ",".join(filters),
                "-c:v",
                "libx264",
                "-pix_fmt",
                "yuv420p",
                "-g",
                "1",
                "-tune",
                "stillimage",
                str(clip),
            ]
        )
        clip_paths.append(clip)

    concat_list = WORK / "video.txt"
    concat_list.write_text("".join(f"file '{clip}'\n" for clip in clip_paths), encoding="utf-8")
    silent = WORK / "silent.mp4"
    run(
        [
            "ffmpeg",
            "-y",
            "-f",
            "concat",
            "-safe",
            "0",
            "-i",
            str(concat_list),
            "-c",
            "copy",
            str(silent),
        ]
    )
    # Frame rounding can leave the picture a fraction shorter than the voice.
    # Hold the last card so the closing line is never cut off.
    silent_seconds = probe_duration(silent)
    if silent_seconds + 0.02 < measured_audio:
        padded = WORK / "silent-padded.mp4"
        run(
            [
                "ffmpeg",
                "-y",
                "-i",
                str(silent),
                "-vf",
                f"tpad=stop_mode=clone:stop_duration={measured_audio - silent_seconds:.3f}",
                "-c:v",
                "libx264",
                "-pix_fmt",
                "yuv420p",
                "-r",
                str(FPS),
                str(padded),
            ]
        )
        silent = padded

    video = OUT / "intro-en.mp4"
    run(
        [
            "ffmpeg",
            "-y",
            "-i",
            str(silent),
            "-i",
            str(narration),
            "-c:v",
            "libx264",
            "-pix_fmt",
            "yuv420p",
            "-preset",
            "medium",
            "-crf",
            "28",
            "-c:a",
            "aac",
            "-b:a",
            "96k",
            "-ac",
            "1",
            "-ar",
            "24000",
            "-shortest",
            "-movflags",
            "+faststart",
            str(video),
        ]
    )

    vtt_cues = []
    for index, (start, end) in enumerate(timeline):
        # Hold the caption a beat into the following gap, without covering the next line.
        hold_until = end + (0.12 if index < len(timeline) - 1 else 0.28)
        next_start = timeline[index + 1][0] if index < len(timeline) - 1 else measured_audio
        vtt_cues.append((start, min(hold_until, next_start - 0.04), index))

    for locale in LOCALES:
        write_vtt(
            locale,
            [(start, end, CUES[index][locale]) for start, end, index in vtt_cues],
        )

    report = {
        "voice": VOICE,
        "rate": RATE,
        "audioSeconds": round(measured_audio, 3),
        "videoSeconds": round(probe_duration(video), 3),
        "videoBytes": video.stat().st_size,
        "cues": [
            {"start": round(start, 3), "end": round(end, 3), "seconds": round(cue_durs[i], 3)}
            for i, (start, end) in enumerate(timeline)
        ],
    }
    (WORK / "timing.json").write_text(json.dumps(report, indent=2), encoding="utf-8")
    print(json.dumps(report, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
