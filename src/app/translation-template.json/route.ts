import { englishMessages } from '../../tools/translate'

export function GET() {
  return new Response(JSON.stringify(englishMessages, null, 2), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Disposition': 'attachment; filename="gamertoollab-translations.json"',
    },
  })
}
