# Muallim AI: Setup Guide

## Setup (isi tarteeb se)

### 1. Supabase
Koi SQL chalane ki zaroorat **nahi**. Aap ka schema aur data wahi rahega.

### 2. n8n (4 workflows)
Pehle har workflow ka backup lein (menu ⋯ > Download).
Phir har workflow ke liye: **purana workflow kholein** > canvas par Ctrl+A > Delete > ⋯ > **Import from File** > `n8n/` folder wali file > Save > **Publish**.
(Naya workflow mat banayein, warna MCP server purane IDs dhoondta rahega.)

Tarteeb: Practice, Assessment, Learning Plan, phir MCP Server.

Import ke baad check karein:
- Har Gemini, Supabase aur Bearer node par credential selected ho.
- Har `Webhook` node ka **Production URL** copy karein. Learning Plan mein yeh webhook **naya** hai (pehle tha hi nahi).
- Supabase credential mein service_role key ho (sirf n8n mein).

### 3. Environment variables (`.env.local` ya AI Studio > Secrets)
```
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
GEMINI_API_KEY=
N8N_ASSESSMENT_WEBHOOK_URL=
N8N_LEARNING_PLAN_WEBHOOK_URL=
N8N_PRACTICE_WEBHOOK_URL=
# Sirf agar webhook URL na dein to MCP use hota hai:
N8N_MCP_SERVER_URL=
N8N_MCP_BEARER_TOKEN=
```
Service-role key kabhi `VITE_` variable mein na dalein.

### 4. Chalana
```
npm install
npm run dev          # http://localhost:3000
# production:
npm run build && npm start
```

### 5. Apne asli account se check karein
Har subject (English, Mathematics, Computer Science) ke saath Multiple Choice, Short Answer aur True/False generate karein, submit karein, aur History aur My Progress dekhein.

## Kya kharab tha aur kyun

| Masla | Asli wajah | Hal |
|---|---|---|
| Ghalat subject, hamesha MCQ | Webhook data `body` mein aata hai, prompt `$json.subject` parhta tha (khali) | `Normalize Input` node; `Validate Questions` node ghalat format ko save nahi hone deta |
| Computer Science error | Upar wali wajah. MCP raaste par "Mathematics" jaisi values "English" ban jati thin | Dono raaston ke liye ek hi subject mapping |
| History aur dashboard khali | Frontend `user_id`, `score_percent` jaise columns mangta tha jo database mein nahi | `databaseService.ts` asli schema par dobara likha |
| Submit Answers adhoora | Sirf screen badalta tha | `quiz_attempts` insert aur `student_progress` update |
| Assessment nahi chalta tha | Workflow mein sawal banane ka hissa nahi tha | Workflow mein `generate` branch |
| Learning Plan | Webhook node nahi tha; student aur subject hardcoded | Webhook add, asli values |
| AI Tutor | Model naam `gemini-helium`; chat ghalat columns mein save | `gemini-3.5-flash-lite`; `messages` jsonb mein save |
| MCP fallback | MCP handshake ke baghair request | Official MCP client |
| Security | Koi bhi doosre student ka `userId` bhej sakta tha | Server login token se ID leta hai |
| `npm install` fail | esbuild aur vite versions ka takraao | esbuild update |
| Purane accounts | `profiles` row na ho to kuch save nahi hota | Login par row ban jati hai |

## Data flow (kaun si cheez kis se judi hai)
```
pages/*.tsx -> services/workflowService -> server.ts -> n8n webhook (ya MCP) -> Gemini -> Supabase
pages/*.tsx -> services/databaseService -> Supabase (RLS)
AI Tutor aur short-answer marking -> server.ts -> Gemini
```

## Jaan lene wali baatein
- "All Subjects" wali tutor chat save nahi hoti, kyun ke schema sirf 3 subjects allow karta hai.
- Daily Goal ab minutes nahi, **activities** (quiz aur assessment) ginta hai, kyun ke time kahin record nahi hota.
- Learning plan ka progress bar hata diya (database mein aisa column nahi).
- Sahi jawab browser tak pahunchte hain, is liye yeh practice app hai, exam system nahi.
- n8n webhooks par password nahi hai. URLs private rakhein. Public launch se pehle Header Auth lagana chahiye (server mein bhi header add karna hoga).
- Pehle se save hue learning plans (hardcoded student wale) waise hi rahenge.

## Kaise test kiya gaya
Local n8n 1.123 par asli workflow files, aap ke schema (RLS samait) wala test Postgres, aur **nakli Gemini**. Webhook aur MCP dono raaston par 62/62 checks pass hue. Aap ke asli n8n Cloud, Supabase aur Gemini par test **nahi** hua.
