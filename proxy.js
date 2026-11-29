import {NextResponse} from 'next/server';
export function proxy(request){const h=new Headers(request.headers);h.set('x-site-lang',request.nextUrl.searchParams.get('lang')==='fr'?'fr':'en');return NextResponse.next({request:{headers:h}})}
export const config={matcher:['/((?!api/|_next/|uploads/|favicon.ico).*)']};
