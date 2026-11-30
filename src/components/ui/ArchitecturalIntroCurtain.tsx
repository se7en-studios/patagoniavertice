/**
 * Cortina de entrada arquitectónica (1,15 s): línea de bronce + firma, y luego
 * dos persianas de caliza que se abren en vertical.
 *
 * Rendimiento / LCP:
 * - Es CSS puro y se sirve en el HTML inicial, oculta por defecto. El script
 *   inline de `INTRO_BOOT_SCRIPT` (en el <head> del layout) marca
 *   `<html data-altum-intro="play">` sólo en la primera visita de la sesión a "/"
 *   y sin reduced motion, ANTES del primer pintado: no hay parpadeo del contenido
 *   ni hay que esperar a hidratar.
 * - El contenido de abajo (foto del Hero incluida) se pinta igual debajo del
 *   overlay, así que no retrasa el LCP. Nunca captura el puntero y a los 1,15 s
 *   queda `visibility: hidden`; el atributo se retira a los 1,3 s para que una
 *   navegación cliente posterior a "/" no la repita.
 */
export function ArchitecturalIntroCurtain() {
  return (
    <div className="altum-intro" aria-hidden="true" role="presentation">
      <div className="altum-intro__shutter altum-intro__shutter--top" />
      <div className="altum-intro__shutter altum-intro__shutter--bottom" />
      <div className="altum-intro__center">
        <span className="altum-intro__label mb-3 font-body text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.38em] text-[#9A783C]">
          ALTUM SCI · RÍO NEGRO
        </span>
        <div className="relative h-px w-full overflow-hidden">
          <div className="altum-intro__line" />
        </div>
      </div>
    </div>
  );
}

/**
 * Script inline para el <head>: decide antes del primer pintado si la cortina
 * se reproduce. Todo el acceso a storage va en try/catch (modo privado, etc.).
 */
export const INTRO_BOOT_SCRIPT = `(function(){try{var d=document.documentElement;if(location.pathname!=="/")return;if(d.getAttribute("data-motion")==="ninguna")return;if(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;var k="altum_intro_seen";try{if(sessionStorage.getItem(k))return;sessionStorage.setItem(k,"1")}catch(e){return}d.setAttribute("data-altum-intro","play");setTimeout(function(){d.removeAttribute("data-altum-intro")},1300)}catch(e){}})();`;

export default ArchitecturalIntroCurtain;
