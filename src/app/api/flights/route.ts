import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const lamin = searchParams.get('lamin');
  const lomin = searchParams.get('lomin');
  const lamax = searchParams.get('lamax');
  const lomax = searchParams.get('lomax');

  // Security check: Verify the password
  const authHeader = request.headers.get('authorization');
  const expectedPassword = process.env.FLIGHT_MAP_PASSWORD;
  
  if (expectedPassword && authHeader !== `Bearer ${expectedPassword}`) {
    return NextResponse.json({ error: 'Unauthorized access. Invalid password.' }, { status: 401 });
  }

  if (!lamin || !lomin || !lamax || !lomax) {
    return NextResponse.json({ error: 'Missing bounding box parameters' }, { status: 400 });
  }

  try {
    const response = await fetch(`https://opensky-network.org/api/states/all?lamin=${lamin}&lomin=${lomin}&lamax=${lamax}&lomax=${lomax}`, {
      headers: {
        'User-Agent': 'LiveD-FlightMap/1.0',
        'Accept': 'application/json'
      },
      next: { revalidate: 10 } // Optional caching to prevent spamming
    });

    if (!response.ok) {
      return NextResponse.json({ error: `API Error: ${response.status}` }, { status: response.status });
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
