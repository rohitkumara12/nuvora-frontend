import { NextRequest, NextResponse } from "next/server";
import axios from "axios";

const OPENCAGE_URL = "https://api.opencagedata.com/geocode/v1/json";

async function getGeocoding(query: string) {
  const response = await axios.get(OPENCAGE_URL, {
    params: {
      q: query,
      key: process.env.OPENCAGE_API_KEY,
      language: "id",
      countrycode: "id",
      limit: 5,
    },
  });

  return response.data.results;
}

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q");

  if (!query?.trim()) {
    return NextResponse.json({ message: "Lokasi wajib diisi" }, { status: 400 });
  }

  try {
    return NextResponse.json(await getGeocoding(query));
  } catch {
    return NextResponse.json({ message: "Gagal mendapatkan lokasi" }, { status: 500 });
  }
}