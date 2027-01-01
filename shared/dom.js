export const $=id=>document.getElementById(id);
export const all=selector=>[...document.querySelectorAll(selector)];
export const small=matchMedia('(max-width:730px), (max-aspect-ratio:4/5) and (max-width:1024px)');
export const still=matchMedia('(max-height:560px), (prefers-reduced-motion:reduce)');
export const pages='https://rahul-gembali.github.io/';
export const source='https://github.com/Rahul-Gembali/';
export const icon=name=>'<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
