/**
 * Runs inline in <head>, before first paint, so the right theme is on <html> from the very first frame
 * (no flash of the wrong palette). useTheme() takes over once the app has mounted.
 */
export const themeScript =
  '(function(){try{var t=localStorage.getItem("theme");' +
  'if(t!=="light"&&t!=="dark"){t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}' +
  'document.documentElement.dataset.theme=t;' +
  'var m=document.querySelector(\'meta[name="theme-color"]\');' +
  'if(m)m.setAttribute("content",t==="dark"?"#130e0b":"#f6efe4")}catch(e){}})();';
