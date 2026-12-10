# Memories — build plan

> Plan escrito durante el reto (Builder Day Manta, 90 min).

One sentence: a host opens a room for a birthday, wedding or farewell, shares a link and QR, everyone leaves a message and photo, and closing the room premieres a cinematic film styled by the occasion.

## Flows

1. **Host** `/` → picks occasion + honoree name → room created → `/h/[code]` with link, QR, live message counter, **Close & premiere**.
2. **Guest** `/r/[code]` → name, message (280 chars), optional photo → "You're in the film". Closed room → link to the premiere.
3. **Premiere** `/p/[code]` → press play → title card, one scene per message (photo with slow zoom, text reveal), credits with every name. Music is generated in the browser per template, so there are no licensing or bandwidth issues.

## Supabase features (4)

- **Auth**: anonymous sign-in for hosts and guests, with no sign-up step.
- **Database**: `rooms`, `messages` with RLS; messages hidden until the premiere.
- **Storage**: `photos` bucket, upload only into your own folder.
- **Realtime**: the host sees messages arrive live; guests see the room close.

## Templates

| Occasion | Palette             | Tempo / mood                  |
| -------- | ------------------- | ----------------------------- |
| birthday | warm coral and gold | 112 bpm, major, bright plucks |
| wedding  | ivory and champagne | 68 bpm, slow pad and bells    |
| farewell | dusk blue and amber | 80 bpm, nostalgic minor       |

## Order of work

1. Schema + RLS + bucket (`supabase/migrations/0001_init.sql`).
2. Supabase client + anonymous session helper + templates config.
3. Create room → host page (QR, live counter, close).
4. Guest page (message + photo upload).
5. Premiere player + procedural music.
6. Metadata (title, description, icon) → deploy on Vercel → submit by minute ~45.
7. Polish: seed the demo room for the Manta host, test on a phone.
