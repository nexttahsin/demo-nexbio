import { createClient } from '@/lib/supabase/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { NextResponse } from 'next/server';

const SYSTEM_PROMPT = `You are an expert web developer and designer. Modify the provided HTML portfolio page based on the user's instructions.

RULES:
1. Output ONLY the complete modified HTML starting with <!DOCTYPE html>
2. Preserve ALL existing content unless the user explicitly asks to change it
3. Keep ALL CSS inside <style> tags in the <head>
4. Keep ALL JavaScript inside <script> tags before </body>
5. Maintain responsive design
6. Do NOT use any external CSS or JS libraries/CDNs
7. Do NOT include any placeholder images - use CSS gradients, shapes, or SVG instead
8. Make only the changes the user requested
9. Ensure the result is a complete, valid HTML document
10. Output NOTHING except the HTML code - no explanations, no markdown, no code fences`;

export async function POST(request: Request) {
  try {
    const supabase = createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { prompt, currentHtml } = await request.json();

    if (!prompt || !currentHtml) {
      return NextResponse.json(
        { error: 'Prompt and current HTML are required' },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'AI service not configured' },
        { status: 500 }
      );
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const userPrompt = `Here is the current HTML portfolio:\n\n${currentHtml}\n\nApply this modification:\n\n${prompt}`;

    const result = await model.generateContent([
      { text: SYSTEM_PROMPT },
      { text: userPrompt },
    ]);

    const response = result.response;
    let html = response.text();

    // Clean up any markdown code fences if present
    html = html.replace(/```html\n?/gi, '').replace(/```\n?/g, '');
    html = html.trim();

    // Ensure it starts with DOCTYPE
    if (!html.toLowerCase().startsWith('<!doctype')) {
      html = '<!DOCTYPE html>\n' + html;
    }

    // Get portfolio and log the generation
    const { data: portfolio } = await supabase
      .from('portfolios')
      .select('id')
      .eq('user_id', user.id)
      .single();

    if (portfolio?.id) {
      await supabase.from('ai_generations').insert({
        user_id: user.id,
        portfolio_id: portfolio.id,
        prompt,
        generation_type: 'modify',
        input_html: currentHtml,
        output_html: html,
        model: 'gemini-1.5-flash',
      });
    }

    return NextResponse.json({ html }, { status: 200 });
  } catch (error) {
    console.error('AI modification error:', error);
    return NextResponse.json(
      { error: 'Failed to modify portfolio' },
      { status: 500 }
    );
  }
}
