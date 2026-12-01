# Hosted activity planner

The teacher opts into a provider request by choosing **Generate AI plan**. **Suggest activities** runs on the device. Both paths require teacher review.

On Vercel, the server can use the project's OIDC identity for AI Gateway when that identity has gateway access and quota. The gateway model is `openai/gpt-4o-mini`. Alternatively, configure a private `AI_GATEWAY_API_KEY` for this project. For Groq, configure a private `GROQ_API_KEY` and the server uses `llama-3.3-70b-versatile`. A configured Groq key takes precedence. For local development, put the chosen project key in the ignored `.env.local` file. Restart the app or redeploy after changing credentials.

Only class, subject, lesson title, objective and support level go to the provider. Leave student names and personal information out of these fields. Uploaded exercise contents stay on the device. The response must contain exactly two activities with titles, pupil-facing text and teaching rationales. Incomplete responses show a retry message. Provider failure never silently substitutes an offline answer.

To verify a deployment, open the English example, choose Guided practice, click Generate AI plan and review both pending drafts and their rationales. Check that the teacher can edit, approve and publish a draft. Record the result against the public deployment before claiming a live model run.
