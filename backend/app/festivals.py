"""Curated Indian festivals dataset for Culture Mode."""

from app.schemas import FestivalInfo

FESTIVALS: list[FestivalInfo] = [
    FestivalInfo(
        id="diwali",
        name="Diwali",
        season="Autumn (Oct–Nov)",
        palette=["Marigold Gold", "Deep Maroon", "Emerald", "Ivory & Zari"],
        vibe="Radiant, festive, and warm",
        typical_attire="Silk kurtas, embroidered lehengas, festive sarees, Nehru jackets, juttis",
        cultural_summary=(
            "The Festival of Lights celebrates prosperity and new beginnings; rich jewel tones, "
            "warm golds, and luminous weaves honour evening pujas and family gatherings."
        ),
        default_weather="Mild Evening",
        default_mood="Festive & Radiant",
    ),
    FestivalInfo(
        id="holi",
        name="Holi",
        season="Spring (Mar)",
        palette=["Crisp White", "Soft Ivory", "Pastel Yellow", "Powder Blue"],
        vibe="Playful, breezy, and carefree",
        typical_attire="Breathable cotton kurtas, chikankari tops, relaxed linen trousers, easy flats",
        cultural_summary=(
            "The Festival of Colours welcomes spring with gulal and water play; breathable whites "
            "and light cottons let vibrant colours shine while keeping you cool outdoors."
        ),
        default_weather="Warm & Sunny",
        default_mood="Playful & Relaxed",
    ),
    FestivalInfo(
        id="navratri",
        name="Navratri & Garba",
        season="Autumn (Sep–Oct)",
        palette=["Crimson", "Royal Blue", "Mustard Yellow", "Peacock Green"],
        vibe="Energetic, expressive, and rhythmic",
        typical_attire="Flared skirts, mirror-work cholis, bandhani dupattas, kediyu-style kurtas, comfortable footwear",
        cultural_summary=(
            "Nine nights of devotion and dance celebrate feminine energy; fluid silhouettes, "
            "vibrant colour-of-the-day palettes, and breathable layers support hours of Garba and Dandiya."
        ),
        default_weather="Warm Evening",
        default_mood="Energetic & Bold",
    ),
    FestivalInfo(
        id="durga-puja",
        name="Durga Puja",
        season="Autumn (Sep–Oct)",
        palette=["Off-White & Lal Paar Red", "Vermilion", "Saffron", "Antique Gold"],
        vibe="Artistic, poetic, and ceremonial",
        typical_attire="Handloom cotton or silk sarees, crisp kurtas, draped dupattas, artisanal jewellery",
        cultural_summary=(
            "Pandal-hopping and Ashtami anjali call for timeless handlooms—especially ivory paired "
            "with vermilion red—balancing grace with comfort for long days out."
        ),
        default_weather="Warm & Humid",
        default_mood="Graceful & Classic",
    ),
    FestivalInfo(
        id="eid",
        name="Eid-ul-Fitr",
        season="Lunar Calendar",
        palette=["Ivory", "Sage Green", "Champagne Gold", "Rosewater Pink"],
        vibe="Refined, serene, and celebratory",
        typical_attire="Chikankari or silk kurtas, flowing shararas, tailored sherwanis, delicate embroidery",
        cultural_summary=(
            "Marking the close of Ramadan, Eid traditions favour fresh, finely crafted garments "
            "in luminous pastels, whites, and jewel accents for morning prayers and feasts."
        ),
        default_weather="Warm & Sunny",
        default_mood="Polished & Serene",
    ),
    FestivalInfo(
        id="onam",
        name="Onam",
        season="Late Monsoon (Aug–Sep)",
        palette=["Kasavu Ivory", "Burnished Gold", "Leaf Green", "Terracotta"],
        vibe="Minimal, sunlit, and rooted in craft",
        typical_attire="Kasavu sarees or mundu, off-white cotton kurtas with gold borders, fresh jasmine accents",
        cultural_summary=(
            "Kerala's harvest festival honours King Mahabali and abundance; unbleached ivory cotton "
            "with woven gold borders (kasavu) embodies understated elegance."
        ),
        default_weather="Warm & Humid",
        default_mood="Minimal & Elegant",
    ),
    FestivalInfo(
        id="pongal",
        name="Pongal & Makar Sankranti",
        season="Winter Harvest (Jan)",
        palette=["Turmeric Yellow", "Sugarcane Green", "Terracotta", "Saffron"],
        vibe="Sunlit, grounded, and joyful",
        typical_attire="Kanjeevaram or cotton-silk weaves, bright kurtas, warm-toned separates",
        cultural_summary=(
            "Celebrating the winter harvest and the sun's northward journey, warm earthy yellows, "
            "greens, and handwoven silks reflect gratitude for nature's bounty."
        ),
        default_weather="Cool & Breezy",
        default_mood="Warm & Cheerful",
    ),
    FestivalInfo(
        id="wedding-sangeet",
        name="Wedding & Sangeet",
        season="Year-round",
        palette=["Midnight Navy", "Emerald", "Wine", "Champagne Gold"],
        vibe="Glamorous, dance-ready, and celebratory",
        typical_attire="Indo-western fusion sets, structured jackets, statement kurtas, metallic accents",
        cultural_summary=(
            "Indian wedding evenings blend heritage craft with high-energy celebration; rich fabrics "
            "paired with easy movement let you transition effortlessly from rituals to the dance floor."
        ),
        default_weather="Mild Evening",
        default_mood="Glamorous & Confident",
    ),
]


def get_festival_by_name_or_id(identifier: str | None) -> FestivalInfo | None:
    if not identifier:
        return None
    target = identifier.strip().lower()
    for festival in FESTIVALS:
        if festival.id == target or festival.name.lower() == target:
            return festival
    return None
