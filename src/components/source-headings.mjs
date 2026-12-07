// Only decorative leading symbols are adapted. Labels, IDs and source files stay intact.
export function splitHeading(heading) {
  const match=heading.match(/^([\p{Extended_Pictographic}\p{Regional_Indicator}\uFE0F\u200D]+\s*)/u);
  return {symbol:match?.[0]||'',label:match?heading.slice(match[0].length):heading};
}
export function quietEssayHeadings(body) {
  return body.replace(/(<h2\b[^>]*>)([\s\S]*?)(<\/h2>)/g,(_,open,text,close)=>{
    const {symbol,label}=splitHeading(text);
    return open+(symbol?`<span class="heading-symbol" aria-hidden="true">${symbol}</span>`:'')+label+close;
  });
}
