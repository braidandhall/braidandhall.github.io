import cutaway from '../../assets/hero-interior-cutaway.webp.base64?raw';

export function GET() {
  return new Response(Buffer.from(cutaway, 'base64'), {
    headers: { 'Content-Type': 'image/webp' },
  });
}
