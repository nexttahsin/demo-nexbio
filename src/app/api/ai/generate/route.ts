import { createClient } from '@/lib/supabase/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { NextResponse } from 'next/server';

const SYSTEM_PROMPT = `You are an expert web developer and designer. Generate a complete, production-ready HTML portfolio page based on the user's description.

RULES:
1. Output ONLY raw HTML starting with <!DOCTYPE html>
2. Include ALL CSS inside <style> tags in the <head>
3. Include ALL JavaScript inside <script> tags before </body>
4. Design must be fully responsive (mobile, tablet, desktop)
5. Use modern, professional design with clean typography
6. Do NOT use any external CSS or JS libraries/CDNs
7. Do NOT include any placeholder images - use CSS gradients, shapes, or SVG instead
8. Include smooth scroll behavior and subtle animations
9. Use semantic HTML5 elements
10. Ensure accessibility (alt tags, ARIA labels, proper heading hierarchy)
11. Make the design visually stunning with modern aesthetics
12. Include sections: Hero/Header, About, Skills/Services, Projects/Work, Contact
13. Output NOTHING except the HTML code - no explanations, no markdown, no code fences`;

export async function POST(request: Request) {
  try {
    const supabase = createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { prompt, templateHtml } = await request.json();

    if (!prompt) {
      return NextResponse.json(
        { error: 'Prompt is required' },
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

    let userPrompt = `Create a portfolio website for the following person:\n\n${prompt}`;

    if (templateHtml) {
      userPrompt += `\n\nUse this template as a starting point and customize it based on the user's description:\n\n${templateHtml}`;
    }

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

    // Get or create portfolio
    const { data: portfolio } = await supabase
      .from('portfolios')
      .select('id')
      .eq('user_id', user.id)
      .single();

    const portfolioId = portfolio?.id;

    // Log the generation
    if (portfolioId) {
      await supabase.from('ai_generations').insert({
        user_id: user.id,
        portfolio_id: portfolioId,
        prompt,
        generation_type: 'generate',
        output_html: html,
        model: 'gemini-1.5-flash',
      });
    }

    return NextResponse.json({ html }, { status: 200 });
  } catch (error) {
    console.error('AI generation error:', error);
    return NextResponse.json(
      { error: 'Failed to generate portfolio' },
      { status: 500 }
    );
  }
}
