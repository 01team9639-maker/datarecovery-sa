#!/usr/bin/env python3
"""مشتقّات صور دراسات الحالة الموثّقة.

المصدر : design/case-studies/<name>.png
الناتج : assets/img/cases/<name>-{480,848}.{webp,avif}

الصور لقطات من فيديو صوّره الفريق أثناء العمل، لا صور تصميم: تبقى بنسبتها
الأصلية ولا تُقصّ مربّعًا كصور الخدمات، لأن قصّ دليل قد يُسقط منه ما يثبته
(عدد العناصر أسفل النافذة، أو مسار سلة المحذوفات على الطرف).

وأعرض مشتقّ هو عرض المصدر نفسه (848): التكبير لا يضيف تفصيلًا إلى لقطة
ضبابية، بل يضاعف وزن الملف ويوهم بدقّة غير موجودة.

⚠️ rox-decryptor.png محجوب المفاتيح مسبقًا (المفتاح العامّ ومفتاح AES وما
لُصق في سطر الإدخال). الأصل غير المحجوب لا يُودَع في المستودع أبدًا: مزامنة
Git تنشر المستودع كلّه إلى الخادم، و.htaccess وحده يحجب design/.

التشغيل: python3 build/make-case-images.py   (يحتاج Pillow بدعم AVIF ≥ 11.3)
"""
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SOURCE_DIR = ROOT / "design" / "case-studies"
OUT_DIR = ROOT / "assets" / "img" / "cases"
WIDTHS = (480, 848)


def derive(source: Path) -> str:
    with Image.open(source) as opened:
        base = opened.convert("RGB")
    report = []
    for width in WIDTHS:
        width = min(width, base.width)
        height = round(base.height * width / base.width)
        resized = base if width == base.width else base.resize((width, height), Image.LANCZOS)
        webp = OUT_DIR / f"{source.stem}-{width}.webp"
        avif = OUT_DIR / f"{source.stem}-{width}.avif"
        resized.save(webp, "WEBP", quality=80, method=6)
        resized.save(avif, "AVIF", quality=58, speed=4)
        report.append(f"{width}×{height} {webp.stat().st_size // 1024}/{avif.stat().st_size // 1024}KB")
    return " · ".join(report)


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    for source in sorted(SOURCE_DIR.glob("*.png")):
        print(f"  ✓ {source.stem}: {derive(source)}")


if __name__ == "__main__":
    main()
