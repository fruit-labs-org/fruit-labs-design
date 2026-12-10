/* Not a client module: a server component can import this string and inline it in <head>. */
/** Sets `data-theme` before the first paint from the stored choice (key `fd-theme`), so there is no wrong-theme flash. */
export const themeScript = "try{var t=localStorage.getItem('fd-theme');if(t){if(t==='system')t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';document.documentElement.setAttribute('data-theme',t)}}catch(e){}";
