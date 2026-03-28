import { NextResponse } from "next/server";
import { verifySession } from "@/lib/auth";
import { prisma } from "@/lib/db";

// Continent mapping by country code
const continentMap: Record<string, string> = {
  US: "North America", CA: "North America", MX: "North America",
  GB: "Europe", DE: "Europe", FR: "Europe", IT: "Europe", ES: "Europe", NL: "Europe",
  PT: "Europe", SE: "Europe", NO: "Europe", DK: "Europe", FI: "Europe", PL: "Europe",
  IE: "Europe", BE: "Europe", AT: "Europe", CH: "Europe", CZ: "Europe", RO: "Europe",
  HU: "Europe", GR: "Europe", UA: "Europe", RU: "Europe", TR: "Europe",
  NG: "Africa", GH: "Africa", KE: "Africa", ZA: "Africa", EG: "Africa", ET: "Africa",
  TZ: "Africa", UG: "Africa", CM: "Africa", CI: "Africa", SN: "Africa", MA: "Africa",
  DZ: "Africa", TN: "Africa", LY: "Africa", AO: "Africa", MZ: "Africa", ZW: "Africa",
  RW: "Africa", BW: "Africa", NA: "Africa", MW: "Africa", ZM: "Africa", SD: "Africa",
  CN: "Asia", JP: "Asia", KR: "Asia", IN: "Asia", PK: "Asia", BD: "Asia",
  ID: "Asia", MY: "Asia", PH: "Asia", TH: "Asia", VN: "Asia", SG: "Asia",
  AE: "Asia", SA: "Asia", IL: "Asia", IQ: "Asia", IR: "Asia", AF: "Asia",
  LK: "Asia", NP: "Asia", MM: "Asia", KH: "Asia", LA: "Asia", TW: "Asia", HK: "Asia",
  BR: "South America", AR: "South America", CO: "South America", CL: "South America",
  PE: "South America", VE: "South America", EC: "South America", UY: "South America",
  PY: "South America", BO: "South America", GY: "South America", SR: "South America",
  AU: "Oceania", NZ: "Oceania", FJ: "Oceania", PG: "Oceania",
  GT: "North America", HN: "North America", SV: "North America", NI: "North America",
  CR: "North America", PA: "North America", CU: "North America", DO: "North America",
  HT: "North America", JM: "North America", TT: "North America", BB: "North America",
  BZ: "North America", BS: "North America",
};

function getContinent(countryCode: string): string {
  return continentMap[countryCode.toUpperCase()] || "Unknown";
}

// POST: Auto-detect and save location from browser coordinates
export async function POST(req: Request) {
  try {
    const session = await verifySession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { latitude, longitude } = body;

    if (typeof latitude !== "number" || typeof longitude !== "number") {
      return NextResponse.json({ error: "Invalid coordinates" }, { status: 400 });
    }

    // Use free OpenStreetMap Nominatim API for reverse geocoding
    const geoRes = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=10&addressdetails=1`,
      {
        headers: {
          "User-Agent": "MindSpark-School-Platform/1.0",
          "Accept-Language": "en",
        },
      }
    );

    if (!geoRes.ok) {
      return NextResponse.json({ error: "Geocoding failed" }, { status: 502 });
    }

    const geoData = await geoRes.json();
    const address = geoData.address || {};

    const country = address.country || null;
    const countryCode = address.country_code?.toUpperCase() || "";
    const state = address.state || address.region || address.province || null;
    const city = address.city || address.town || address.village || address.hamlet || address.municipality || null;
    const localGovt = address.county || address.local_government || address.district || address.suburb || null;
    const continent = getContinent(countryCode);

    const user = await prisma.user.update({
      where: { id: session.userId },
      data: {
        continent,
        country,
        state,
        city,
        localGovt,
        latitude,
        longitude,
      },
      select: {
        id: true,
        continent: true,
        country: true,
        state: true,
        city: true,
        localGovt: true,
        latitude: true,
        longitude: true,
      },
    });

    return NextResponse.json(user);
  } catch (error) {
    console.error("Location update error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

// PUT: Manually update location fields
export async function PUT(req: Request) {
  try {
    const session = await verifySession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { continent, country, state, city, localGovt } = body;

    const updateData: Record<string, unknown> = {};
    if (continent !== undefined) updateData.continent = continent;
    if (country !== undefined) updateData.country = country;
    if (state !== undefined) updateData.state = state;
    if (city !== undefined) updateData.city = city;
    if (localGovt !== undefined) updateData.localGovt = localGovt;

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json({ error: "No fields to update" }, { status: 400 });
    }

    const user = await prisma.user.update({
      where: { id: session.userId },
      data: updateData,
      select: {
        id: true,
        continent: true,
        country: true,
        state: true,
        city: true,
        localGovt: true,
      },
    });

    return NextResponse.json(user);
  } catch (error) {
    console.error("Location manual update error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
