import React, { useState, useCallback, useRef, useEffect, useMemo, type CSSProperties } from 'react'
import type { ComponentFile } from 'site-builder-foundation'
import {
  SiteToolbar,
  BlockAnnotationBar,
  SectionWrapper,
  HeaderSectionWrapper,
  FluidEngineGrid,
  feRowsHeight,
  feSnapHeight,
  feSnapTop,
  FE_ROW_GAP,
  feBrickWidth,
  feBrickHeight,
  useBlockDrag,
  BlockHover,
  PortaledAnnotationBar,
  AddSectionDivider,
  GridOverlay,
  HANDLE_POSITIONS,
  SiteThemes,
  useSiteThemes,
  EditIcon,
} from 'site-builder-foundation'
import { useFileManager } from './hooks/useFileManager'
import IDEPanel from './components/IDEPanel'
import IdeaCarousel from './components/IdeaCarousel'
import { wrapSrcdoc } from './components/IdeaCarousel'
import PromptPill from './components/PromptPill'
import { useHeroMaskMorph } from './hooks/useHeroMaskMorph'
import { useIdeaGeneration } from './hooks/useIdeaGeneration'
import { useSchemaParser } from './hooks/useSchemaParser'
import { useContainerStyles } from './hooks/useContainerStyles'
import { transformIdeaToComponent, buildSchemaUpdateMessage } from './utils/ideaToComponent'
import { buildContainerTransform, anchorToTransformOrigin } from './types/schema-extensions'
import DitheringShader from './components/DitheringShader'
import ToolboxDrawer from './components/ToolboxDrawer'
import { FaRegImages } from 'react-icons/fa'
import { FiGrid } from 'react-icons/fi'
import { CgShoppingCart } from 'react-icons/cg'
import { Agentation } from 'agentation'
import { Analytics } from '@vercel/analytics/react'

// ── Black confetti — fires on unwired actions as a prototype affordance ───────

function spawnBlackConfetti(e: React.MouseEvent) {
  const x = e.clientX
  const y = e.clientY
  for (let i = 0; i < 14; i++) {
    const el = document.createElement('div')
    el.style.cssText = `
      position: fixed; width: 6px; height: 6px; pointer-events: none; z-index: 99999;
      background: #0E0E0E; left: ${x}px; top: ${y}px;
    `
    const angle = Math.random() * Math.PI * 2
    const v = 60 + Math.random() * 100
    const vx = Math.cos(angle) * v
    const vy = Math.sin(angle) * v
    el.animate([
      { transform: 'translate(0,0) scale(1)', opacity: 1 },
      { transform: `translate(${vx}px,${vy}px) scale(0)`, opacity: 0 },
    ], { duration: 500 + Math.random() * 300, easing: 'cubic-bezier(0,0.5,0.5,1)', fill: 'forwards' })
    document.body.appendChild(el)
    setTimeout(() => el.remove(), 900)
  }
}

// ── Figma assets ──────────────────────────────────────────────────────────────

// Adrienne Raquel portrait used in the code block
const ADRIENNE_PHOTO = '/assets/adrienne.png'
// Squarespace logotype — inline SVG from squarespace.com (208×30 viewBox)
function SquarespaceLogo({ fill = 'white' }: { fill?: string }) {
  return (
    <svg width="208" height="30" viewBox="0 0 208 30" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path fillRule="evenodd" clipRule="evenodd" d="M21.5542 6.19939L23.3865 8.02863L23.3835 8.03156L11.6382 19.7716C10.3536 21.0568 8.63974 21.7655 6.81638 21.7655C4.99302 21.7655 3.27918 21.0568 1.99454 19.7716C-0.663544 17.113 -0.663544 12.7899 1.99454 10.1314L12.1296 0L13.9618 1.82923L3.82678 11.9606C2.17806 13.6075 2.17806 16.2896 3.82678 17.9394C5.4755 19.5893 8.16022 19.5893 9.80894 17.9394L21.5542 6.19939ZM19.4349 4.12313L7.74291 15.8808L5.92251 14.0486L17.6145 2.29096C18.8932 1.00285 20.5982 0.294098 22.4127 0.294098C24.2272 0.294098 25.9321 1.00285 27.2108 2.29096L28.1225 3.20558L26.2992 5.03775L25.3875 4.12313C24.5942 3.32321 23.5404 2.88502 22.4127 2.88502C21.2849 2.88502 20.2282 3.32321 19.4349 4.12313ZM35.0074 10.2284C33.7228 8.94325 32.0089 8.2345 30.1856 8.2345C28.3622 8.2345 26.6484 8.94325 25.3637 10.2284L13.6184 21.9684L15.4477 23.7977L27.193 12.0577C28.8417 10.4078 31.5265 10.4108 33.1752 12.0577C33.9714 12.8546 34.4125 13.9163 34.4125 15.0485C34.4125 16.1808 33.9744 17.2424 33.1752 18.0394L23.0401 28.1708L24.8724 30L35.0074 19.8687C37.6655 17.2101 37.6655 12.887 35.0074 10.2284ZM29.2606 14.1178L29.262 14.1163H29.2591L29.2606 14.1178ZM29.2606 14.1178L17.57 25.8739C15.9272 27.5238 13.2573 27.5267 11.6145 25.8739L10.7028 24.9593L8.87947 26.7915L9.79115 27.7061C11.0699 28.9942 12.7748 29.703 14.5893 29.703C16.4038 29.703 18.1088 28.9942 19.3875 27.7061L31.0795 15.9484L29.2606 14.1178Z" fill={fill} />
      <path fillRule="evenodd" clipRule="evenodd" d="M47.9687 18.065C48.1187 18.8149 48.4687 19.4031 49.0216 19.8266C49.5715 20.2501 50.2979 20.4618 51.1978 20.4618C52.0977 20.4618 52.7683 20.253 53.2506 19.8354C53.7329 19.4178 53.977 18.8708 53.977 18.1885C53.977 17.8562 53.9123 17.5739 53.7829 17.3445C53.6535 17.1151 53.4741 16.921 53.2417 16.7622C53.0094 16.6034 52.7241 16.4681 52.383 16.3563C52.0419 16.2446 51.6595 16.1269 51.239 16.0034L50.1362 15.6917C49.4833 15.5123 48.8951 15.2917 48.3775 15.0359C47.8599 14.78 47.4158 14.4771 47.0482 14.1301C46.6806 13.7831 46.4012 13.3831 46.2101 12.9331C46.0189 12.4832 45.9248 11.9568 45.9248 11.3598C45.9248 10.7628 46.0483 10.1569 46.2924 9.63053C46.5365 9.10411 46.8835 8.65121 47.3335 8.27478C47.7835 7.89834 48.3275 7.60425 48.9686 7.38957C49.6097 7.17488 50.3303 7.06607 51.1331 7.06607C52.6447 7.06607 53.8446 7.43074 54.7298 8.16008C55.615 8.88942 56.1326 9.8658 56.2826 11.0892L53.8299 11.298C53.6799 10.6716 53.38 10.1864 52.93 9.83933C52.4801 9.4923 51.8536 9.31879 51.0508 9.31879C50.3009 9.31879 49.7156 9.49524 49.2951 9.85109C48.8716 10.204 48.6598 10.6598 48.6598 11.2157C48.6598 11.5362 48.7216 11.8009 48.8451 12.0185C48.9686 12.2332 49.1451 12.4214 49.3774 12.5802C49.6097 12.739 49.8921 12.8831 50.2244 13.0067C50.5596 13.1331 50.9361 13.2655 51.3596 13.4037L52.4006 13.736C53.0535 13.9448 53.6446 14.1624 54.1681 14.3918C54.6916 14.6212 55.1386 14.8947 55.5062 15.2153C55.8738 15.5358 56.1562 15.9181 56.3532 16.3622C56.5502 16.8063 56.6502 17.3562 56.6502 18.0091C56.6502 18.7032 56.5149 19.3384 56.2414 19.9148C55.9679 20.4912 55.5886 20.9824 55.0974 21.3853C54.6063 21.7882 54.024 22.0999 53.3506 22.3234C52.6771 22.5469 51.9301 22.6557 51.1125 22.6557C49.6009 22.6557 48.3393 22.294 47.3335 21.5735C46.3248 20.85 45.7072 19.7619 45.4749 18.3003L47.9687 18.0709V18.065ZM67.1947 9.5982C66.4601 9.59839 65.8048 9.73661 65.2259 10.0129C64.6465 10.2893 64.1554 10.6716 63.7554 11.1627C63.3525 11.6539 63.0467 12.2332 62.835 12.9008C62.6232 13.5713 62.5203 14.2977 62.5203 15.0859C62.5203 15.8741 62.6291 16.6034 62.8467 17.2798C63.0643 17.9562 63.3731 18.5414 63.776 19.0384C64.176 19.5355 64.6671 19.9237 65.2465 20.2089C65.8258 20.4912 66.4817 20.6324 67.2169 20.6324C67.9521 20.6324 68.6079 20.4971 69.1873 20.2295C69.7666 19.9589 70.2548 19.5855 70.6577 19.1002C71.0606 18.6179 71.3694 18.0327 71.587 17.3504C71.8047 16.6681 71.9135 15.9182 71.9135 15.1035C71.9135 14.2889 71.8047 13.5655 71.587 12.889C71.3694 12.2126 71.0606 11.6333 70.6577 11.151C70.2548 10.6687 69.7637 10.2893 69.1755 10.0129C68.5906 9.73659 67.9294 9.59837 67.1947 9.5982ZM67.2169 7.35724C68.3197 7.35724 69.3284 7.5484 70.2401 7.92777C71.1518 8.30715 71.9282 8.83945 72.5693 9.52467C73.2075 10.2099 73.7045 11.0275 74.0603 11.9833C74.4132 12.9361 74.5897 13.9801 74.5897 15.1153C74.5897 16.2505 74.4015 17.3533 74.028 18.3003C73.6515 19.2473 73.1192 20.0678 72.4252 20.7589L74.3868 23.1028V23.8292H71.8958L70.5283 22.1293C70.0519 22.3499 69.5402 22.5234 68.9961 22.6469C68.4521 22.7704 67.8668 22.8351 67.2404 22.8351C66.1111 22.8351 65.0936 22.644 64.1878 22.2646C63.282 21.8852 62.5115 21.3529 61.8792 20.6677C61.2469 19.9825 60.7557 19.1678 60.4087 18.2209C60.0617 17.2739 59.8882 16.2417 59.8882 15.1212C59.8882 14.0007 60.0617 12.9479 60.4087 11.998C60.7557 11.051 61.2498 10.2364 61.888 9.55114C62.5262 8.86591 63.2996 8.33067 64.2054 7.94247C65.1112 7.55722 66.114 7.36312 67.2169 7.36312V7.35724ZM87.0296 19.5149C86.4476 20.1733 85.6335 20.5027 84.5901 20.503C83.5468 20.5027 82.7327 20.1733 82.1507 19.5149C81.5654 18.8561 81.2743 17.8444 81.2743 16.4828V7.35724H78.7098V16.5446C78.7098 17.6298 78.8451 18.5561 79.1157 19.3267C79.3892 20.0972 79.7744 20.7295 80.2773 21.2235C80.7773 21.7147 81.3919 22.0764 82.1183 22.3058C82.8447 22.5352 83.6829 22.6499 84.5916 22.6499C85.5004 22.6499 86.3209 22.5352 87.0531 22.3058C87.7854 22.0764 88.403 21.7176 88.9059 21.2235C89.4058 20.7295 89.794 20.0972 90.0646 19.3267C90.3352 18.5561 90.4704 17.6268 90.4704 16.5446V7.35724H87.906V16.4828C87.906 17.8444 87.6119 18.8561 87.0296 19.5149ZM102.725 15.9446H97.8178L98.6667 13.6125C98.8461 13.1184 98.999 12.689 99.1225 12.3214C99.246 11.9538 99.3607 11.6274 99.4636 11.3392C99.5085 11.2135 99.5518 11.0933 99.5931 10.9786L99.5941 10.9756C99.6471 10.8284 99.6969 10.69 99.743 10.5598C99.8283 10.3275 99.9107 10.0952 99.993 9.86285H100.634C100.784 10.2981 100.958 10.8039 101.152 11.3774C101.343 11.9509 101.599 12.6949 101.916 13.6095L102.725 15.9446ZM93.1172 21.6382L98.3961 7.65131H102.31L107.528 21.6382V22.3557H104.96L103.469 18.1562H97.0286L95.5376 22.3557H93.1143V21.6382H93.1172ZM115.542 14.3683H113.306V14.3654V9.85991H115.542C116.512 9.85991 117.285 10.0246 117.859 10.3481C118.432 10.6745 118.721 11.2627 118.721 12.0744C118.721 12.8861 118.435 13.4713 117.868 13.8301C117.3 14.1889 116.527 14.3683 115.542 14.3683ZM119.456 22.3557H121.938V21.6382L117.694 16.3328C118.159 16.224 118.606 16.0593 119.038 15.8417C119.468 15.6241 119.847 15.3388 120.176 14.9918C120.503 14.6418 120.767 14.2183 120.965 13.7213C121.162 13.2243 121.262 12.642 121.262 11.9715C121.262 10.4275 120.679 9.27468 119.518 8.51004C118.971 8.14243 118.359 7.90716 117.682 7.80423C117.006 7.7013 116.291 7.65131 115.539 7.65131H110.76V22.3557H113.304V16.5798H114.965L119.456 22.3557ZM125.173 7.65131H134.734V9.90403H127.702V13.7536H134.24V15.9652H127.702V20.103H134.878V22.3557H125.173V7.65131ZM140.608 18.071L140.607 18.065L140.61 18.0709L140.608 18.071ZM140.608 18.071C140.759 18.8181 141.108 19.4042 141.659 19.8266C142.212 20.2501 142.936 20.4618 143.836 20.4618C144.736 20.4618 145.406 20.253 145.888 19.8354C146.371 19.4178 146.615 18.8708 146.615 18.1885C146.615 17.8562 146.55 17.5739 146.421 17.3445C146.291 17.1151 146.112 16.921 145.88 16.7622C145.647 16.6034 145.362 16.4681 145.021 16.3563C144.68 16.2446 144.297 16.1269 143.877 16.0034L142.774 15.6917C142.121 15.5123 141.533 15.2917 141.015 15.0359C140.498 14.78 140.054 14.4771 139.689 14.1301C139.321 13.7831 139.042 13.3831 138.851 12.9331C138.66 12.4832 138.566 11.9568 138.566 11.3598C138.566 10.7628 138.689 10.1569 138.933 9.63053C139.177 9.10411 139.524 8.65121 139.974 8.27478C140.424 7.90128 140.968 7.60425 141.609 7.38957C142.251 7.17488 142.971 7.06607 143.774 7.06607C145.286 7.06607 146.485 7.43074 147.371 8.16008C148.256 8.88942 148.773 9.8658 148.923 11.0892L146.471 11.298C146.321 10.6716 146.021 10.1864 145.571 9.83933C145.121 9.4923 144.494 9.31879 143.692 9.31879C142.942 9.31879 142.356 9.49524 141.936 9.85109C141.512 10.204 141.304 10.6598 141.304 11.2157C141.304 11.5362 141.365 11.8009 141.489 12.0185C141.612 12.2332 141.789 12.4214 142.021 12.5802C142.254 12.739 142.536 12.8831 142.868 13.0067C143.203 13.1331 143.58 13.2655 144 13.4037L145.042 13.736C145.694 13.9448 146.286 14.1624 146.809 14.3918C147.332 14.6212 147.779 14.8947 148.147 15.2153C148.515 15.5358 148.797 15.9181 148.994 16.3622C149.191 16.8063 149.291 17.3562 149.291 18.0091C149.291 18.7032 149.156 19.3384 148.882 19.9148C148.609 20.4912 148.229 20.9824 147.738 21.3853C147.247 21.7882 146.665 22.0999 145.991 22.3234C145.318 22.5469 144.571 22.6557 143.753 22.6557C142.242 22.6557 140.98 22.294 139.974 21.5735C138.966 20.85 138.348 19.7619 138.116 18.3003L140.608 18.071ZM155.717 14.4918H158.22C158.678 14.4918 159.099 14.4536 159.481 14.3801C159.864 14.3065 160.196 14.1801 160.481 14.0036C160.766 13.8272 160.99 13.5919 161.149 13.2919C161.308 12.9949 161.387 12.6302 161.387 12.195C161.387 11.7597 161.308 11.3745 161.149 11.0686C160.99 10.7628 160.769 10.5246 160.493 10.3481C160.214 10.1717 159.884 10.0481 159.502 9.97168C159.12 9.89816 158.705 9.85993 158.261 9.85993H155.717V14.4889V14.4918ZM153.111 7.65132H158.573C159.587 7.65132 160.437 7.76601 161.125 7.99834C161.813 8.23067 162.369 8.55123 162.793 8.96001C163.216 9.3688 163.522 9.8511 163.71 10.404C163.898 10.9569 163.993 11.5539 163.993 12.195C163.993 12.9596 163.863 13.6243 163.607 14.1919C163.352 14.7594 162.978 15.227 162.493 15.5947C162.005 15.9623 161.416 16.2387 160.719 16.424C160.025 16.6093 159.24 16.7004 158.364 16.7004H155.717V22.3528H153.111V7.65132ZM174.189 15.9446H169.28L169.277 15.9476L170.127 13.6125C170.307 13.1184 170.46 12.689 170.583 12.3214C170.707 11.9538 170.821 11.6274 170.924 11.3392C170.97 11.2122 171.013 11.0909 171.055 10.9751L171.057 10.9707C171.109 10.8253 171.158 10.6885 171.204 10.5598C171.289 10.3276 171.371 10.0953 171.454 9.86309L171.454 9.86301L171.454 9.86293L171.454 9.86285H172.095C172.233 10.2575 172.387 10.7102 172.559 11.2186L172.612 11.3774C172.806 11.9509 173.062 12.6949 173.38 13.6095L174.189 15.9446ZM169.86 7.65131L164.581 21.6382H164.578V22.3557H167.001L168.492 18.1562H174.933L176.424 22.3557H178.991V21.6382L173.774 7.65131H169.86ZM194.578 18.4679C194.346 19.0414 194.037 19.5825 193.66 20.0883C193.281 20.5942 192.825 21.0382 192.287 21.4176C191.752 21.797 191.128 22.097 190.42 22.3175C189.711 22.5381 188.923 22.6499 188.058 22.6499C186.958 22.6499 185.958 22.4587 185.055 22.0764C184.155 21.6941 183.385 21.1647 182.75 20.4883C182.112 19.8119 181.62 19.0061 181.273 18.068C180.926 17.1328 180.753 16.1181 180.753 15.0241C180.753 13.9301 180.926 12.9155 181.273 11.9803C181.62 11.0451 182.114 10.2334 182.758 9.55114C183.403 8.86885 184.176 8.33067 185.076 7.94247C185.976 7.55134 186.985 7.35724 188.099 7.35724C189.723 7.35724 191.081 7.73367 192.172 8.4836C193.266 9.23353 194.04 10.2334 194.493 11.4774L191.872 11.9891C191.514 11.2392 191.017 10.6452 190.375 10.2158C189.734 9.78641 188.961 9.56879 188.055 9.56879C187.326 9.56879 186.676 9.70701 186.105 9.98639C185.535 10.2658 185.052 10.651 184.661 11.1392C184.27 11.6303 183.97 12.2068 183.764 12.8743C183.558 13.5419 183.455 14.2566 183.455 15.0183C183.455 15.7799 183.561 16.5122 183.776 17.1739C183.988 17.8356 184.3 18.4062 184.705 18.8885C185.111 19.3708 185.602 19.7501 186.182 20.0207C186.758 20.2942 187.42 20.4295 188.161 20.4295C189.123 20.4295 189.917 20.1972 190.543 19.7325C191.169 19.2678 191.655 18.7002 191.999 18.0297L194.578 18.4591V18.4679ZM207.559 7.47485H197.942V22.3205H207.703V20.0472H200.486V15.8681H207.062V13.636H200.486V9.74816H207.559V7.47485Z" fill={fill} />
    </svg>
  )
}

// ── Starter code ─────────────────────────────────────────────────────────────

const STARTER_CODE = `import React from 'react'

export const schema = {
  image: {
    type: 'string',
    label: 'Image',
    defaultValue: '${ADRIENNE_PHOTO}'
  },
  imageSize: {
    type: 'number',
    label: 'Image Size',
    defaultValue: 300,
    min: 100,
    max: 600,
    step: 10,
    tab: 'design'
  }
}

export default function HeroImage({
  image = schema.image.defaultValue,
  imageSize = schema.imageSize.defaultValue
}) {
  return (
    <div style={{ position: 'relative', width: imageSize, height: imageSize }}>
      <img
        src={image}
        alt=""
        style={{
          width: '100%', height: '100%',
          objectFit: 'cover',
          cursor: 'pointer'
        }}
      />
    </div>
  )
}
`

const initialFiles: ComponentFile[] = [
  {
    id: 'file-1',
    name: 'index.tsx',
    language: 'typescript',
    content: STARTER_CODE,
    isEntry: true,
  },
  {
    id: 'file-2',
    name: 'styles.css',
    language: 'css',
    content: `.image-skewed-mask {
  position: relative;
  width: 100%;
  height: 100%;
}

.image-skewed-mask__image-container {
  width: 100%;
  height: 100%;
  overflow: hidden;
  clip-path: polygon(
    23.6238% 25.712%,
    87.2823% 18.0084%,
    76.3762% 74.288%,
    12.7177% 81.9916%
  );
}

.image-skewed-mask__image-container img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transform: scale(1.3);
  transform-origin: top center;
}

/* Entrance reveal */
@keyframes heroRevealIn {
  0%   { transform: scaleX(0); opacity: 0; }
  100% { transform: scaleX(1); opacity: 1; }
}

.hero-mask-entrance {
  animation: heroRevealIn 0.9s cubic-bezier(0.22, 1, 0.36, 1) 0.9s both;
}
`,
    isEntry: false,
  },
  {
    id: 'file-3',
    name: 'maskMorph.ts',
    language: 'typescript',
    content: `// 3D rotation matrix → clip-path polygon projection
// Drives continuously morphing mask via requestAnimationFrame

const SPAN = 38
const topLeft = [-SPAN, -SPAN, -SPAN]
const topRight = [SPAN, -SPAN, -SPAN]

function dot(a: number[], b: number[]) {
  return a.reduce((sum, v, i) => sum + v * b[i], 0)
}

function buildMatrix(rotX: number, rotY: number, rotZ: number) {
  const cx = Math.cos(rotX), sx = Math.sin(rotX)
  const cy = Math.cos(rotY), sy = Math.sin(rotY)
  const cz = Math.cos(rotZ), sz = Math.sin(rotZ)
  return {
    row0: [cy * cz, sx * sy * cz - cx * sz, cx * sy * cz + sx * sz],
    row1: [cy * sz, sx * sy * sz + cx * cz, cx * sy * sz - sx * cz],
  }
}

export function animate(el: HTMLElement) {
  function update(t: number) {
    const s = t / 1000
    const rotX = 0.12 * Math.sin(s * 0.53) + 0.07 * Math.sin(s * 0.89 + 1.3)
    const rotY = 0.14 * Math.sin(s * 0.41 + 0.7) + 0.08 * Math.sin(s * 0.73 + 2.1)
    const rotZ = 0.10 * Math.sin(s * 0.61 + 1.9) + 0.06 * Math.sin(s * 1.03 + 0.4)

    const { row0, row1 } = buildMatrix(rotX, rotY, rotZ)
    const tlX = dot(row0, topLeft) + 50
    const tlY = dot(row1, topLeft) + 50
    const trX = dot(row0, topRight) + 50
    const trY = dot(row1, topRight) + 50

    el.style.clipPath = \`polygon(
      \${tlX.toFixed(4)}% \${tlY.toFixed(4)}%,
      \${trX.toFixed(4)}% \${trY.toFixed(4)}%,
      \${(100 - tlX).toFixed(4)}% \${(100 - tlY).toFixed(4)}%,
      \${(100 - trX).toFixed(4)}% \${(100 - trY).toFixed(4)}%
    )\`
    requestAnimationFrame(update)
  }
  requestAnimationFrame(update)
}
`,
    isEntry: false,
  },
  {
    id: 'file-4',
    name: 'schema.json',
    language: 'json',
    content: `{
  "image": {
    "type": "string",
    "label": "Image",
    "defaultValue": "/assets/adrienne.png"
  },
  "maskSpeed": {
    "type": "number",
    "label": "Morph Speed",
    "defaultValue": 1,
    "min": 0.1,
    "max": 3,
    "step": 0.1
  },
  "maskSpan": {
    "type": "number",
    "label": "Mask Size",
    "defaultValue": 38,
    "min": 20,
    "max": 48,
    "step": 1
  }
}
`,
    isEntry: false,
  },
  {
    id: 'file-assets-placeholder',
    name: 'assets/adrienne.png',
    language: 'plaintext',
    content: '',
    isEntry: false,
  },
  {
    id: 'file-utils-placeholder',
    name: 'utils/confetti.ts',
    language: 'typescript',
    content: `import type { ConfettiOptions } from '../types'

export function spawnConfetti(
  container: HTMLElement,
  colors: string[],
  opts: Partial<ConfettiOptions> = {},
) {
  const count = opts.count ?? 20
  const duration = opts.duration ?? 800
  const spread = opts.spread ?? 150

  for (let i = 0; i < count; i++) {
    const el = document.createElement('div')
    el.className = 'pixel-confetti'
    el.style.background = colors[Math.floor(Math.random() * colors.length)]
    el.style.left = \`\${50 + (Math.random() - 0.5) * 20}%\`
    el.style.top = \`\${50 + (Math.random() - 0.5) * 20}%\`

    const angle = Math.random() * Math.PI * 2
    const v = spread * (0.6 + Math.random() * 0.4)
    const vx = Math.cos(angle) * v
    const vy = Math.sin(angle) * v

    el.animate([
      { transform: 'translate(0,0) scale(1)', opacity: 1 },
      { transform: \`translate(\${vx}px,\${vy}px) scale(0)\`, opacity: 0 },
    ], { duration: duration + Math.random() * 400, easing: 'cubic-bezier(0,0.5,0.5,1)' })

    container.appendChild(el)
    setTimeout(() => el.remove(), duration + 500)
  }
}
`,
    isEntry: false,
  },
  {
    id: 'file-5',
    name: 'readme.md',
    language: 'markdown',
    content: `# HeroImage

Interactive hero image component with decorative corner accents
and a confetti click effect.

## Props

| Prop          | Type   | Default                          |
|---------------|--------|----------------------------------|
| image         | string | /assets/adrienne.png             |
| size          | number | 300                              |
| cornerTop     | color  | hsl(var(--lightaccent-hsl))      |
| cornerBottom  | color  | hsl(var(--accent-hsl))           |
| overlay       | color  | gradient                         |
| droplet       | color  | radial gradient                  |

## Usage

\`\`\`tsx
import HeroImage from './index'

<HeroImage size={400} cornerTop="#ff6b6b" />
\`\`\`
`,
    isEntry: false,
  },
]

// ── App ───────────────────────────────────────────────────────────────────────

export default function App() {
  const dismissPanelRef = useRef<(() => void) | null>(null)
  const [isPanelOpen, setIsPanelOpen] = useState(false)
  const [breakpoint, setBreakpoint] = useState<'desktop' | 'mobile'>('desktop')
  const [isBlockSelected, setIsBlockSelected] = useState(false)
  const [isPanelExiting, setIsPanelExiting] = useState(false)
  const [isAnnotationExiting, setIsAnnotationExiting] = useState(false)
  const [snappedSide, setSnappedSide] = useState<'left' | 'right' | null>(null)
  const [editorPanelWidth, setEditorPanelWidth] = useState(575)
  const [blockPositions, setBlockPositions] = useState<Record<string, { left: number; top: number }>>({})
  const [darkMode, setDarkMode] = useState(false)
  const [heroReloadKey, setHeroReloadKey] = useState(0)
  const [isSiteStylesOpen, setIsSiteStylesOpen] = useState(false)
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('anthropic-api-key') || '')
  const themeState = useSiteThemes()
  const { ideas, isGenerating, error: ideaError, generate: generateIdeas, dismiss: dismissIdeas, activeDividerIndex } = useIdeaGeneration(apiKey)
  const [activePrompt, setActivePrompt] = useState('')
  const [keepDividerOpen, setKeepDividerOpen] = useState<number | null>(null)
  const [containerStyles, updateContainerStyles] = useContainerStyles()
  const [isTransforming, setIsTransforming] = useState(false)
  const [activeSectionId, setActiveSectionId] = useState<string | null>(null)
  const [heroSchemaValues, setHeroSchemaValues] = useState<Record<string, unknown>>({})
  const transformAbortRef = useRef<AbortController | null>(null)

  // Add Section floating menu state
  const [addSectionMenu, setAddSectionMenu] = useState<{ anchorX: number; anchorY: number; dividerIndex: number } | null>(null)
  const [isAddSectionMenuExiting, setIsAddSectionMenuExiting] = useState(false)
  const plusIconRef = useRef<SVGElement | null>(null)
  const plusBtnRef = useRef<HTMLElement | null>(null)
  const grayFillRef = useRef<HTMLElement | null>(null)

  const handleAddSectionMenuClose = useCallback(() => {
    setIsAddSectionMenuExiting(true)
    if (plusIconRef.current) {
      plusIconRef.current.style.transform = 'rotate(0deg)'
    }
    // Clear active state
    document.querySelectorAll('[data-menu-open]').forEach(el => el.removeAttribute('data-menu-open'))
    setTimeout(() => {
      setAddSectionMenu(null)
      setIsAddSectionMenuExiting(false)
    }, 120)
  }, [])

  const handleAddSectionClick = useCallback((e: React.MouseEvent, dividerIndex: number) => {
    // Check if click is from the chat input's plus button (inside .chat-glow-wrap)
    const isFromChatInput = (e.target as HTMLElement).closest('.chat-glow-wrap')
    if (isFromChatInput) {
      // Open "Add to Prompt" dropdown
      if (addSectionMenu && addSectionMenu.dividerIndex === dividerIndex) {
        handleAddSectionMenuClose()
        return
      }
      const btn = (e.target as HTMLElement).closest('button') ?? (e.target as HTMLElement)
      const btnRect = btn.getBoundingClientRect()
      setAddSectionMenu({ anchorX: btnRect.left + btnRect.width / 2, anchorY: btnRect.top, dividerIndex })
      // Mark the divider wrapper so CSS can style the active button
      const wrapper = btn.closest('[data-divider]')
      if (wrapper) (wrapper as HTMLElement).setAttribute('data-menu-open', 'true')
    } else {
      // "ADD SECTION" button — confetti + dismiss editor
      spawnBlackConfetti(e)
      dismissPanelRef.current?.()
    }
  }, [addSectionMenu, handleAddSectionMenuClose])

  // Per-section state: each generated section owns its own code, schema values, and ref
  const [insertedSections, setInsertedSections] = useState<Array<{ id: string; html: string; dividerIndex: number; code: string; schemaValues: Record<string, unknown>; title: string }>>([])
  const sectionRefs = useRef<Map<string, HTMLDivElement | null>>(new Map())

  // Active section's data
  const activeSection = insertedSections.find(s => s.id === activeSectionId) ?? null
  const activeSectionCode = activeSection?.code ?? ''
  const activeSectionSchema = useSchemaParser(activeSectionCode)
  const activeSectionSchemaValues = activeSection?.schemaValues ?? {}

  const updateSectionCode = useCallback((sectionId: string, code: string) => {
    setInsertedSections(prev => prev.map(s => s.id === sectionId ? { ...s, code } : s))
  }, [])

  const updateSectionSchemaValues = useCallback((sectionId: string, key: string, value: unknown) => {
    setInsertedSections(prev => prev.map(s =>
      s.id === sectionId ? { ...s, schemaValues: { ...s.schemaValues, [key]: value } } : s
    ))
  }, [])

  const handlePromptSubmit = useCallback((prompt: string, dividerIndex: number) => {
    setActivePrompt(prompt)
    setKeepDividerOpen(null)
    generateIdeas(prompt, dividerIndex)
    dismissPanelRef.current?.()
  }, [generateIdeas])

  const handleApiKeySave = useCallback((key: string) => {
    setApiKey(key)
    localStorage.setItem('anthropic-api-key', key)
  }, [])
  const containerRef = useRef<HTMLDivElement>(null)
  const blockRef = useRef<HTMLDivElement>(null)
  const focusedCanvas = snappedSide !== null && !activeSectionId

  const {
    files,
    activeFile,
    activeFileId,
    setActiveFileId,
    updateFileContent,
    addFile,
  } = useFileManager(initialFiles)

  const componentName = 'maskMorph'
  const fileName = activeFile?.name ?? 'index.tsx'
  const parsedSchema = useSchemaParser(activeFile?.content ?? '')

  const [showGrid, setShowGrid] = useState<'off' | 'columns' | 'fluid'>('off')
  const [isCarouselExiting, setIsCarouselExiting] = useState(false)

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'G' && e.shiftKey) {
        setShowGrid(prev => prev === 'off' ? 'columns' : prev === 'columns' ? 'fluid' : 'off')
      }
      if ((e.metaKey || e.ctrlKey) && e.key === 'z') {
        e.preventDefault()
        setBlockPositions({})
      }
      if (e.key === 'Escape') {
        if (keepDividerOpen !== null) {
          setKeepDividerOpen(null)
        } else if (isPanelOpen) {
          dismissPanelRef.current?.()
        } else if (activeDividerIndex !== null && !isCarouselExiting) {
          setIsCarouselExiting(true)
        }
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [activeDividerIndex, dismissIdeas, isPanelOpen, keepDividerOpen, isCarouselExiting])

  const handleCodeChange = useCallback((val: string) => {
    updateFileContent(activeFileId, val)
  }, [activeFileId, updateFileContent])

  const handleOpenIDE = useCallback(() => {
    setIsAnnotationExiting(true)
    setTimeout(() => {
      setIsPanelOpen(true)
      setIsAnnotationExiting(false)
    }, 120)
  }, [])

  const handleIdeaTransform = useCallback((htmlContent: string, title: string, sectionId: string) => {
    if (!apiKey) return

    // Abort any in-flight transform
    if (transformAbortRef.current) transformAbortRef.current.abort()
    const abort = new AbortController()
    transformAbortRef.current = abort

    setIsTransforming(true)
    setActiveSectionId(sectionId)

    transformIdeaToComponent(htmlContent, title, apiKey, abort.signal)
      .then(componentCode => {
        if (abort.signal.aborted) return
        console.log('[schema] Transform complete for', sectionId, '- code length:', componentCode.length)
        updateSectionCode(sectionId, componentCode)
      })
      .catch((err) => {
        if (abort.signal.aborted) return
        console.warn('[schema] Transform failed for', sectionId, ':', err)
      })
      .finally(() => {
        if (!abort.signal.aborted) setIsTransforming(false)
      })
  }, [apiKey, updateSectionCode, handleOpenIDE])

  const handleSectionSelect = useCallback((sectionId: string) => {
    // If editing a different section or the hero, close first then reopen for new target
    if (isPanelOpen && activeSectionId !== sectionId) {
      setIsPanelExiting(true)
      setTimeout(() => {
        setIsPanelExiting(false)
        setActiveSectionId(sectionId)
        setIsPanelOpen(true)
      }, 180)
    } else {
      setActiveSectionId(sectionId)
      if (!isPanelOpen) handleOpenIDE()
    }
  }, [isPanelOpen, activeSectionId, handleOpenIDE])

  const handleSectionVisibility = useCallback((sectionId: string, isVisible: boolean) => {
    if (!isVisible && sectionId === activeSectionId && isPanelOpen) {
      setIsPanelExiting(true)
      setTimeout(() => {
        setIsPanelOpen(false)
        setIsPanelExiting(false)
        setSnappedSide(null)
        setActiveSectionId(null)
      }, 180)
    }
  }, [activeSectionId, isPanelOpen])

  const handleDismissPanel = useCallback(() => {
    if (!isPanelOpen) return
    setIsBlockSelected(false)
    setIsPanelExiting(true)
    setTimeout(() => {
      setIsPanelOpen(false)
      setIsPanelExiting(false)
      setSnappedSide(null)
      setDarkMode(false)
      setActiveSectionId(null)
    }, 180)
  }, [isPanelOpen])
  dismissPanelRef.current = handleDismissPanel

  // Dismiss editor when its block/section scrolls below 10% visibility
  useEffect(() => {
    if (!isPanelOpen || !blockRef.current || activeSectionId) return
    const el = blockRef.current
    const observer = new IntersectionObserver(
      ([entry]) => { if (!entry.isIntersecting) handleDismissPanel() },
      { threshold: 0.2 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [isPanelOpen, activeSectionId, handleDismissPanel])

  const handlePanelStateChange = useCallback((state: 'floating' | 'snapped-left' | 'snapped-right') => {
    setSnappedSide(state === 'snapped-left' ? 'left' : state === 'snapped-right' ? 'right' : null)
  }, [])

  const handleBlockPicked = useCallback((_sectionId: string, blockName: string) => {
    if (blockName === 'Code') {
      if (isPanelOpen && activeSectionId) {
        // Switching from section editor to hero editor
        setIsPanelExiting(true)
        setTimeout(() => {
          setIsPanelExiting(false)
          setIsBlockSelected(true)
          setActiveSectionId(null)
          setIsPanelOpen(true)
        }, 180)
      } else {
        setIsBlockSelected(true)
        setActiveSectionId(null)
        handleOpenIDE()
      }
    }
  }, [isPanelOpen, activeSectionId, handleOpenIDE])

  const GROUT = 16
  const stylesTransition = 'all 0.5s cubic-bezier(0.22, 1, 0.36, 1)'

  return (
    <div style={{
      width: '100vw',
      height: '100vh',
      display: 'flex',
      flexDirection: 'row',
      overflow: 'hidden',
      background: isSiteStylesOpen ? 'var(--rosetta-bg-inset)' : 'var(--rosetta-bg-default)',
    }}>
      {/* ── Grout wrapper — toolbar + canvas inset together when Styles is open ── */}
      <div style={{
        flex: 1,
        minWidth: 0,
        display: 'flex',
        flexDirection: 'column',
        padding: isSiteStylesOpen ? `${GROUT}px 0 ${GROUT}px ${GROUT}px` : 0,
        transition: stylesTransition,
        filter: isSiteStylesOpen
          ? 'drop-shadow(0px 16px 64px rgba(0, 0, 0, 0.12)) drop-shadow(0px 0px 1px rgba(0, 0, 0, 0.08))'
          : 'none',
        zIndex: 1,
        position: 'relative',
      }}>
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          flex: 1,
          overflow: 'hidden',
          borderRadius: isSiteStylesOpen ? 6 : 0,
          transition: stylesTransition,
        }}>
          <SiteToolbar
            onSave={(e: React.MouseEvent) => spawnBlackConfetti(e)}
            onExit={() => { setIsPanelOpen(false); setDarkMode(false) }}
            onUndo={() => setBlockPositions({})}
            activeBreakpoint={breakpoint}
            onBreakpointChange={setBreakpoint}
            onRun={(e: React.MouseEvent) => spawnBlackConfetti(e)}
            onStyles={() => setIsSiteStylesOpen(prev => !prev)}
            isSiteStylesOpen={isSiteStylesOpen}
            apiKey={apiKey}
            onApiKeySave={handleApiKeySave}
            componentName={focusedCanvas ? componentName : undefined}
          />

          <div ref={containerRef} style={{ flex: 1, position: 'relative', overflow: 'hidden', pointerEvents: isSiteStylesOpen ? 'none' : undefined }}>
            <SiteCanvas
          isSelected={isBlockSelected}
          isAnnotationExiting={isAnnotationExiting}
          isPanelOpen={isPanelOpen}
          onSelectBlock={() => setIsBlockSelected(true)}
          onDeselectBlock={() => { setIsBlockSelected(false); setKeepDividerOpen(null); if (isPanelOpen) handleDismissPanel() }}
          onOpenIDE={handleOpenIDE}
          showGrid={showGrid}
          blockRef={blockRef}
          focusedCanvas={focusedCanvas}
          snappedSide={snappedSide}
          editorPanelWidth={editorPanelWidth}
          onBlockPicked={handleBlockPicked}
          heroReloadKey={heroReloadKey}
          blockPositions={blockPositions}
          setBlockPos={(id: string, l: number, t: number) => setBlockPositions(prev => ({ ...prev, [id]: { left: l, top: t } }))}
          ideas={ideas}
          isGenerating={isGenerating}
          ideaError={ideaError}
          activeDividerIndex={activeDividerIndex}
          onPromptSubmit={handlePromptSubmit}
          onDismissIdeas={dismissIdeas}
          onIdeaTransform={handleIdeaTransform}
          insertedSections={insertedSections}
          setInsertedSections={setInsertedSections}
          activeSectionId={activeSectionId}
          activeSectionSchema={activeSectionSchema}
          activeSectionSchemaValues={activeSectionSchemaValues}
          containerStyles={containerStyles}
          sectionRefs={sectionRefs}
          onSectionVisibility={handleSectionVisibility}
          onSectionSelect={handleSectionSelect}
          isCarouselExiting={isCarouselExiting}
          onCarouselExitComplete={() => { dismissIdeas(activeDividerIndex!); setIsCarouselExiting(false) }}
          activePrompt={activePrompt}
          keepDividerOpen={keepDividerOpen}
          onChipFollowUp={(dividerIndex: number) => {
            const prevPrompt = activePrompt
            setKeepDividerOpen(dividerIndex)
            setActivePrompt('')
            // Defer dismiss so keepDividerOpen renders the placeholder first
            setTimeout(() => {
              dismissIdeas(dividerIndex)
            }, 50)
            // Inject previous prompt into textarea after divider re-renders
            setTimeout(() => {
              const textarea = document.querySelector('textarea[placeholder="Make it real"]') as HTMLTextAreaElement | null
              if (textarea) {
                // React-compatible value setter
                const nativeSetter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')?.set
                if (nativeSetter) {
                  nativeSetter.call(textarea, prevPrompt)
                  textarea.dispatchEvent(new Event('input', { bubbles: true }))
                }
                textarea.focus()
                textarea.select()
              }
            }, 100)
          }}
          onAddSectionClick={handleAddSectionClick}
          addSectionMenuDivider={addSectionMenu?.dividerIndex ?? null}
          addSectionMenuAnchorX={addSectionMenu?.anchorX}
          addSectionMenuAnchorY={addSectionMenu?.anchorY}
          isAddSectionMenuExiting={isAddSectionMenuExiting}
          addSectionMenuItems={addSectionMenu ? [
            { label: 'Site assets', action: () => { spawnBlackConfetti({ clientX: addSectionMenu.anchorX, clientY: addSectionMenu.anchorY } as React.MouseEvent); handleAddSectionMenuClose() }, icon: <FaRegImages size={16} /> },
            { label: 'Custom collection', action: () => { spawnBlackConfetti({ clientX: addSectionMenu.anchorX, clientY: addSectionMenu.anchorY } as React.MouseEvent); handleAddSectionMenuClose() }, icon: <FiGrid size={16} /> },
            { label: 'Store inventory', action: () => { spawnBlackConfetti({ clientX: addSectionMenu.anchorX, clientY: addSectionMenu.anchorY } as React.MouseEvent); handleAddSectionMenuClose() }, icon: <CgShoppingCart size={16} /> },
          ] : undefined}
          onAddSectionMenuClose={handleAddSectionMenuClose}
        />

        {/* Click-outside overlay — behind panel (z:9), dismisses on tap.
            Stays visible during exit animation to prevent block hover flash. */}
        {/* Dismiss overlay removed — scroll must remain enabled while panel is open.
            Panel dismisses via click on canvas background (onDeselectBlock). */}

        {isPanelOpen && (
          <IDEPanel
            code={activeSectionId ? activeSectionCode : (activeFile?.content ?? '')}
            componentName={activeSectionId ? (activeSection?.title ?? 'Section') : componentName}
            fileName={activeSectionId ? 'index.tsx' : fileName}
            activeLanguage="typescript"
            files={activeSectionId
              ? deriveComponentFiles(activeSectionCode, activeSection?.title ?? 'Section')
              : files}
            activeFileId={activeSectionId ? 'section-entry' : activeFileId}
            onSelectFile={(fileId: string) => {
              // If selecting a generated section component, switch to that section's editor
              const sectionMatch = insertedSections.find(s => `section-${s.id}` === fileId)
              if (sectionMatch) {
                setActiveSectionId(sectionMatch.id)
              } else {
                setActiveSectionId(null)
                setActiveFileId(fileId)
              }
            }}
            isExiting={isPanelExiting}
            darkMode={darkMode}
            onToggleDarkMode={() => setDarkMode(d => !d)}
            extraProjects={insertedSections.filter(s => s.code).map(s => ({
              id: s.id,
              name: truncateTitle(s.title || 'Section'),
              fileId: `section-${s.id}`,
              htmlContent: s.html,
            }))}
            containerRef={containerRef}
            blockRef={activeSectionId ? { current: sectionRefs.current.get(activeSectionId) ?? null } as React.RefObject<HTMLDivElement | null> : blockRef}
            onDismiss={handleDismissPanel}
            onCodeChange={activeSectionId
              ? (val) => updateSectionCode(activeSectionId, val)
              : handleCodeChange}
            onPanelStateChange={handlePanelStateChange}
            onPanelWidthChange={setEditorPanelWidth}
            onAddFile={activeSectionId ? undefined : addFile}
            onReload={activeSectionId ? undefined : () => setHeroReloadKey(k => k + 1)}
            schema={activeSectionId ? activeSectionSchema : parsedSchema}
            schemaValues={activeSectionId ? activeSectionSchemaValues : heroSchemaValues}
            onSchemaChange={activeSectionId
              ? (key, val) => updateSectionSchemaValues(activeSectionId, key, val)
              : (key, val) => setHeroSchemaValues(prev => ({ ...prev, [key]: val }))}
            containerStyles={containerStyles}
            onContainerStyleChange={updateContainerStyles}
            componentTitle={activeSectionId ? truncateTitle(activeSection?.title ?? 'Section') : componentName}
            defaultView="code"
            themePalette={themeState.userTheme.color.palette}
            isSchemaLoading={activeSectionId ? isTransforming : false}
          />
        )}
          </div>
        </div>
      </div>

      {/* ── Site Themes Panel ── */}
      <SiteThemes isOpen={isSiteStylesOpen} themeState={themeState} onClose={() => setIsSiteStylesOpen(false)} />

      <Agentation />
      {/* Chat plus button active state when "Add to Prompt" dropdown is open */}
      <style>{`
        [data-menu-open] .chat-glow-wrap button:first-of-type {
          background: rgba(0,0,0,0.06) !important;
          transform: scale(1.048) !important;
        }
        [data-menu-open] .chat-glow-wrap button:first-of-type svg {
          transform: rotate(45deg);
          transition: transform 0.2s cubic-bezier(0.22, 1, 0.36, 1);
        }
        /* Edit Section FAB — appears on section hover, same as ADD BLOCK */
        .section-hover-zone:hover .edit-section-fab {
          opacity: 1 !important;
          transform: translateY(0) !important;
          pointer-events: auto !important;
        }
      `}</style>
      {/* Site Themes overrides: cap dialog height, fix disclosure chevron color + card hover */}
      <style>{`
        dialog[class*="_container_pfdmi"] [class*="_box_pfdmi"] {
          max-height: 650px;
          overflow: auto;
        }
        [class*="_disclosure_thqg8"] svg {
          color: var(--rosetta-fg-muted) !important;
        }
        [class*="_disclosure_thqg8"][class*="_buttonBox_thqg8"] {
          background-color: var(--rosetta-bg-muted) !important;
        }
        [class*="_buttonBox_thqg8"]:hover {
          --card-background-color: #DEDEDE !important;
        }
        [class*="_disclosure_thqg8"][class*="_buttonBox_thqg8"]:hover {
          background-color: #DEDEDE !important;
        }
        /* Themes card: Aa centered + button column visible */
        [class*="_container_bx5fz"] {
          min-height: 79px;
          padding: 8px !important;
          gap: 6px !important;
          grid-template-columns: min-content 1fr 52px !important;
          align-items: center !important;
        }
        [class*="_heading_bx5fz"] {
          font-size: 32px !important;
          display: flex !important;
          align-items: center !important;
          justify-content: center !important;
          aspect-ratio: auto !important;
        }
        [class*="_button_bx5fz"] {
          width: 52px !important;
          min-width: 52px !important;
          height: 52px !important;
          font-size: .55em !important;
        }
        /* Forms card: remove inner bg shape, let form UI float on card gray */
        [class*="_buttonBox_thqg8"]:has([class*="_container_8tn8q"]) [class*="_wrap_17wzg"] {
          box-shadow: none !important;
          background: transparent !important;
        }
        dialog[class*="_container_pfdmi"] {
          transition: opacity 0.18s ease-out, margin-top 0.18s ease-out !important;
          margin-top: 0px;
        }
        dialog[class*="_container_pfdmi"][class*="_hidden_pfdmi"] {
          opacity: 0 !important;
          margin-top: 8px !important;
          scale: 1 !important;
        }
      `}</style>
    </div>
  )
}

// ── Site Canvas ───────────────────────────────────────────────────────────────

/** Derive a multi-file structure from a single component code string */
function deriveComponentFiles(code: string, title: string): import('site-builder-foundation').ComponentFile[] {
  // Extract <style> blocks → styles.css
  const styleBlocks: string[] = []
  const codeWithoutStyles = code.replace(/<style[^>]*>([\s\S]*?)<\/style>/gi, (_, css) => {
    styleBlocks.push(css.trim())
    return ''
  })

  // Extract schema object → schema.json
  const schemaMatch = code.match(/export\s+const\s+schema\s*=\s*(\{[\s\S]*?\n\})/m)
  const schemaJson = schemaMatch ? schemaMatch[1] : null

  const files: import('site-builder-foundation').ComponentFile[] = [
    { id: 'section-entry', name: 'index.tsx', language: 'typescript', content: code, isEntry: true },
  ]
  if (styleBlocks.length > 0) {
    files.push({ id: 'section-styles', name: 'styles.css', language: 'css', content: styleBlocks.join('\n\n'), isEntry: false })
  }
  if (schemaJson) {
    files.push({ id: 'section-schema', name: 'schema.json', language: 'json', content: schemaJson, isEntry: false })
  }
  files.push({
    id: 'section-readme',
    name: 'readme.md',
    language: 'markdown',
    content: `# ${title}\n\nGenerated component — edit schema values in the Content and Design tabs, or modify the code directly.\n\n## Files\n- \`index.tsx\` — React component with schema and template\n- \`styles.css\` — Extracted CSS animations and custom properties\n- \`schema.json\` — Parameterizable values for the CMS controls\n`,
    isEntry: false,
  })
  return files
}

/** Truncate component titles to max 3 words */
function truncateTitle(title: string, maxWords = 3): string {
  const words = title.split(/\s+/)
  return words.length <= maxWords ? title : words.slice(0, maxWords).join(' ')
}

const BLOCK_W = 566
const BLOCK_H_BASE = 480

const CLARKSON = 'Clarkson, "Helvetica Neue", Helvetica, Arial, sans-serif'

/** Placeholder that hides the foundation's generation wrapper entirely
 *  so the chat input underneath is fully interactive. Restores on unmount. */
function KeepOpenPlaceholder() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const wrapper = ref.current?.parentElement
    if (wrapper) wrapper.style.display = 'none'
    return () => { if (wrapper) wrapper.style.display = '' }
  }, [])
  return <div ref={ref} />
}

function ChipButton({ label, hoverLabel, pulsing, onClick }: {
  label: string
  hoverLabel?: string
  pulsing?: boolean
  onClick: () => void
}) {
  const [hovered, setHovered] = useState(false)
  const displayLabel = hovered && hoverLabel ? hoverLabel : label
  const ref = useRef<HTMLDivElement>(null)

  // Entrance: use Web Animations API (guaranteed to fire)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    el.animate([
      { opacity: 0, transform: 'scale(1.2) translateY(-10px)' },
      { opacity: 1, transform: 'scale(1) translateY(0)' },
    ], {
      duration: 400,
      delay: 250,
      easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
      fill: 'backwards',
    })
  }, [])

  return (
    <div
      ref={ref}
      onMouseDown={(e) => e.stopPropagation()}
      onClick={(e) => { e.stopPropagation(); onClick() }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 8,
        background: hovered ? '#C8C8C8' : '#DBDBDB',
        color: '#666666',
        borderRadius: 20,
        padding: '8px 16px',
        maxWidth: 400,
        cursor: 'pointer',
        transition: 'background 0.2s ease, transform 0.2s ease',
        transform: hovered ? 'scale(1.03)' : 'scale(1)',
      }}
    >
      {!(hovered && hoverLabel) && (
        <span style={{
          width: 5,
          height: 5,
          borderRadius: '50%',
          background: '#999999',
          flexShrink: 0,
          animation: pulsing ? 'prompt-pill-pulse 1.2s ease-in-out infinite' : 'none',
        }} />
      )}
      <span style={{
        fontFamily: CLARKSON,
        fontSize: 12,
        fontWeight: 500,
        lineHeight: '16px',
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
      }}>
        {displayLabel}
      </span>
    </div>
  )
}

function SiteCanvas({
  isSelected,
  isAnnotationExiting,
  isPanelOpen,
  onSelectBlock,
  onDeselectBlock,
  onOpenIDE,
  showGrid,
  blockRef,
  focusedCanvas,
  snappedSide,
  editorPanelWidth = 575,
  onBlockPicked,
  heroReloadKey,
  blockPositions,
  setBlockPos,
  ideas,
  isGenerating,
  ideaError,
  activeDividerIndex,
  onPromptSubmit,
  onDismissIdeas,
  onIdeaTransform,
  insertedSections,
  setInsertedSections,
  activeSectionId,
  activeSectionSchema,
  activeSectionSchemaValues,
  containerStyles: containerStylesProp,
  sectionRefs,
  onSectionVisibility,
  onSectionSelect,
  isCarouselExiting,
  onCarouselExitComplete,
  activePrompt = '',
  keepDividerOpen = null,
  onChipFollowUp,
  onAddSectionClick,
  addSectionMenuDivider,
  addSectionMenuAnchorX,
  addSectionMenuAnchorY,
  isAddSectionMenuExiting,
  addSectionMenuItems,
  onAddSectionMenuClose,
}: {
  isSelected: boolean
  isAnnotationExiting: boolean
  isPanelOpen: boolean
  onSelectBlock: () => void
  onDeselectBlock: () => void
  onOpenIDE: () => void
  showGrid: 'off' | 'columns' | 'fluid'
  blockRef: React.RefObject<HTMLDivElement | null>
  focusedCanvas: boolean
  snappedSide: 'left' | 'right' | null
  editorPanelWidth?: number
  onBlockPicked: (sectionId: string, blockName: string) => void
  heroReloadKey: number
  blockPositions: Record<string, { left: number; top: number }>
  setBlockPos: (id: string, left: number, top: number) => void
  ideas: import('./hooks/useIdeaGeneration').IdeaItem[]
  isGenerating: boolean
  ideaError: string | null
  activeDividerIndex: number | null
  onPromptSubmit: (prompt: string, dividerIndex: number) => void
  onDismissIdeas: (dividerIndex: number) => void
  onIdeaTransform?: (htmlContent: string, title: string, sectionId: string) => void
  insertedSections: Array<{ id: string; html: string; dividerIndex: number; code: string; schemaValues: Record<string, unknown>; title: string }>
  setInsertedSections: React.Dispatch<React.SetStateAction<Array<{ id: string; html: string; dividerIndex: number; code: string; schemaValues: Record<string, unknown>; title: string }>>>
  activeSectionId?: string | null
  activeSectionSchema?: import('./types/schema-extensions').TabbedComponentSchema | null
  activeSectionSchemaValues?: Record<string, unknown>
  containerStyles?: import('./types/schema-extensions').ContainerStyles
  sectionRefs: React.MutableRefObject<Map<string, HTMLDivElement | null>>
  onSectionVisibility?: (sectionId: string, isVisible: boolean) => void
  onSectionSelect?: (sectionId: string) => void
  isCarouselExiting?: boolean
  onCarouselExitComplete?: () => void
  activePrompt?: string
  keepDividerOpen?: number | null
  onChipFollowUp?: (dividerIndex: number) => void
  onAddSectionClick?: (e: React.MouseEvent, dividerIndex: number) => void
  addSectionMenuDivider?: number | null
  addSectionMenuAnchorX?: number
  addSectionMenuAnchorY?: number
  isAddSectionMenuExiting?: boolean
  addSectionMenuItems?: Array<{ label: string; action: () => void; icon?: React.ReactNode; border?: boolean }>
  onAddSectionMenuClose?: () => void
}) {
  const dividerWrapperRefs = useRef<(HTMLDivElement | null)[]>([null, null])

  // Disable AddSectionDivider cursor-follow when dropdown menu is open
  useEffect(() => {
    if (addSectionMenuDivider == null) return
    const wrapper = dividerWrapperRefs.current[addSectionMenuDivider]
    if (!wrapper) return
    const stop = (e: MouseEvent) => e.stopPropagation()
    wrapper.addEventListener('mousemove', stop, true)
    return () => wrapper.removeEventListener('mousemove', stop, true)
  }, [addSectionMenuDivider])

  // Clicking outside dropdown should dismiss it WITHOUT collapsing the chat input.
  // Capture mousedown before the AddSectionDivider's click-outside handler can see it.
  useEffect(() => {
    if (addSectionMenuDivider == null || !onAddSectionMenuClose) return
    const handleMouseDown = (e: MouseEvent) => {
      const menu = document.querySelector('[role="menu"]')
      if (menu?.contains(e.target as Node)) return
      // Block the event from reaching the AddSectionDivider's collapse handler
      e.stopPropagation()
      onAddSectionMenuClose()
    }
    // Delay so the opening click doesn't immediately dismiss
    const raf = requestAnimationFrame(() => {
      document.addEventListener('mousedown', handleMouseDown, true)
    })
    return () => {
      cancelAnimationFrame(raf)
      document.removeEventListener('mousedown', handleMouseDown, true)
    }
  }, [addSectionMenuDivider, onAddSectionMenuClose])

  // Scroll newly added section to center of viewport where carousel was
  const lastSectionCount = useRef(insertedSections.length)
  useEffect(() => {
    if (insertedSections.length <= lastSectionCount.current) {
      lastSectionCount.current = insertedSections.length
      return
    }
    lastSectionCount.current = insertedSections.length

    // Get the newest section (appended last)
    const newest = insertedSections[insertedSections.length - 1]
    if (!newest) return

    const scroller = canvasRef.current
    if (!scroller) return

    // Get the viewport center Y (approximate where carousel was)
    const scrollerRect = scroller.getBoundingClientRect()
    const viewportCenterY = scrollerRect.height / 2

    // Wait for carousel collapse (400ms) then poll for section measurement
    const scrollToIt = (attempt = 0) => {
      const el = sectionRefs.current.get(newest.id)
      if (!el) {
        if (attempt < 30) setTimeout(() => scrollToIt(attempt + 1), 100)
        return
      }
      const iframe = el.querySelector('iframe')
      let contentH = 0
      try {
        const doc = iframe?.contentDocument
        if (doc) contentH = Math.max(doc.documentElement.scrollHeight, doc.body?.scrollHeight || 0)
      } catch {}
      if (contentH < 10 && attempt < 30) {
        setTimeout(() => scrollToIt(attempt + 1), 100)
        return
      }

      // Section center = elTop + contentH/2. We want that at viewportCenterY.
      const elTop = el.getBoundingClientRect().top - scrollerRect.top + scroller.scrollTop
      const scrollTarget = elTop + contentH / 2 - viewportCenterY
      scroller.scrollTo({ top: Math.max(0, scrollTarget), behavior: 'auto' })

      // Re-scroll after carousel collapse finishes (layout shifts during collapse)
      setTimeout(() => {
        const elTop2 = el.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop
        const scrollTarget2 = elTop2 + contentH / 2 - viewportCenterY
        scroller.scrollTo({ top: Math.max(0, scrollTarget2), behavior: 'smooth' })
      }, 500)
    }
    scrollToIt()
  }, [insertedSections])

  // ESC cancels FLIP animation

  const [isBlockHovered, setIsBlockHovered] = useState(false)
  const canvasRef = useRef<HTMLDivElement>(null)
  const codeBlockInnerRef = useRef<HTMLDivElement>(null)
  const heroMaskRef = useHeroMaskMorph()
  const [blockTransform, setBlockTransform] = useState<string | null>(null)
  const [codeBlockResolved, setCodeBlockResolved] = useState<{ left: number; top: number; width: number; height: number } | null>(null)
  const naturalOriginRef = useRef<{ x: number; y: number } | null>(null)
  const [canvasWidth, setCanvasWidth] = useState(window.innerWidth)

  const [anyBlockDragging, setAnyBlockDragging] = useState(false)
  const handleDragStateChange = useCallback((dragging: boolean) => {
    setAnyBlockDragging(dragging)
  }, [])


  // Track canvas width for FE grid row height calculations
  useEffect(() => {
    const el = canvasRef.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => setCanvasWidth(entry.contentRect.width))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // Section heights based on FE grid rows
  const HERO_ROWS = 15
  const SPLIT_ROWS = 20
  const heroHeight = feRowsHeight(HERO_ROWS, canvasWidth)
  const splitHeight = feRowsHeight(SPLIT_ROWS, canvasWidth)
  const BLOCK_H = feSnapHeight(BLOCK_H_BASE, canvasWidth)

  // Resolve code block position for drag
  const codeBlockDraggedPos = blockPositions['hero-code']
  useEffect(() => {
    const el = blockRef.current
    if (!el) return
    const update = () => {
      setCodeBlockResolved({ left: el.offsetLeft, top: el.offsetTop, width: el.offsetWidth, height: el.offsetHeight })
    }
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [canvasWidth, heroHeight, BLOCK_H, codeBlockDraggedPos])

  const codeBlockDraggable = !focusedCanvas && !isPanelOpen && codeBlockResolved !== null && canvasWidth > 0

  const handleCodeBlockDrop = useCallback((left: number, top: number) => {
    setBlockPos('hero-code', left, top)
  }, [setBlockPos])

  const {
    isDragging: isCodeDragging,
    naturalOffset: codeNaturalOffset,
    snappedPosition: codeSnappedPos,
    isSettling: isCodeSettling,
    dragHandleProps: codeDragProps,
  } = useBlockDrag({
    initialLeft: codeBlockResolved?.left ?? 0,
    initialTop: codeBlockResolved?.top ?? 0,
    width: codeBlockResolved?.width ?? 0,
    height: codeBlockResolved?.height ?? 0,
    containerWidth: canvasWidth,
    sectionHeight: heroHeight,
    enabled: codeBlockDraggable,
    onDrop: handleCodeBlockDrop,
  })

  // Notify drag state for code block
  const prevCodeDragging = useRef(false)
  useEffect(() => {
    if (isCodeDragging !== prevCodeDragging.current) {
      prevCodeDragging.current = isCodeDragging
      handleDragStateChange(isCodeDragging)
    }
  }, [isCodeDragging, handleDragStateChange])

  // Capture the block's natural grid-position origin once on first focus
  // so we can compute deltas without clearing the transform each time.
  useEffect(() => {
    if (!focusedCanvas) {
      naturalOriginRef.current = null
    }
  }, [focusedCanvas])

  // Reset scroll & compute FLIP transform when entering/leaving focused mode
  useEffect(() => {
    if (!blockRef.current || !canvasRef.current) return

    if (focusedCanvas && snappedSide) {
      // Reset scroll so block origin is predictable
      canvasRef.current.scrollTop = 0

      const block = blockRef.current
      const canvasRect = canvasRef.current.getBoundingClientRect()
      let raf1 = 0

      const computeTarget = () => {
        const PANEL_SIZE = editorPanelWidth + 22 // panel width + margins
        let availableLeft: number
        let availableWidth: number

        if (snappedSide === 'left') {
          availableLeft = PANEL_SIZE - canvasRect.left
          availableWidth = canvasRect.width - PANEL_SIZE
        } else {
          availableLeft = 0
          availableWidth = canvasRect.width - PANEL_SIZE
        }

        return {
          x: canvasRect.left + availableLeft + availableWidth / 2,
          y: canvasRect.top + canvasRect.height / 2,
        }
      }

      if (naturalOriginRef.current) {
        // Already focused — switching sides. Animate directly to new center.
        const origin = naturalOriginRef.current
        const target = computeTarget()
        const deltaX = target.x - origin.x
        const deltaY = target.y - origin.y
        setBlockTransform(`translate3d(${deltaX}px, ${deltaY}px, 0) scale(1.12)`)
      } else {
        // First focus — measure natural position, then animate
        block.style.transition = 'none'
        block.style.transform = ''

        const ids = { raf2: 0 }
        raf1 = requestAnimationFrame(() => {
          const blockRect = block.getBoundingClientRect()
          const origin = {
            x: blockRect.left + blockRect.width / 2,
            y: blockRect.top + blockRect.height / 2,
          }
          naturalOriginRef.current = origin

          const target = computeTarget()
          const deltaX = target.x - origin.x
          const deltaY = target.y - origin.y

          ids.raf2 = requestAnimationFrame(() => {
            block.style.transition = ''
            setBlockTransform(`translate3d(${deltaX}px, ${deltaY}px, 0) scale(1.12)`)
          })
        })

        return () => {
          cancelAnimationFrame(raf1)
          cancelAnimationFrame(ids.raf2)
        }
      }
    } else {
      setBlockTransform(null)
    }
  }, [focusedCanvas, snappedSide, editorPanelWidth, blockRef])

  // Dissolve style for elements that should fade out
  const dissolveStyle: CSSProperties = {
    opacity: focusedCanvas ? 0 : 1,
    pointerEvents: focusedCanvas ? 'none' : undefined,
    transition: 'opacity 0.35s cubic-bezier(0.22, 1, 0.36, 1)',
  }

  const buildGenerationContent = (dividerIndex: number, carouselNode: React.ReactNode) => {
    const ideasReady = !isGenerating && ideas.length > 0
    const handleChipClick = () => {
      onChipFollowUp?.(dividerIndex)
    }

    return (
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
        <div style={{ flex: 1, minHeight: 0 }}>
          {carouselNode}
        </div>
        {/* Inline prompt chip — below thumbnails, Rosetta light theme */}
        {activePrompt && (
          <div style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            padding: '12px 0 16px',
            flexShrink: 0,
            background: '#E7E7E7',
          }}>
            <ChipButton
              label={ideasReady ? 'Ask a follow-up' : activePrompt}
              hoverLabel={isGenerating ? 'Start over' : undefined}
              pulsing={isGenerating}
              onClick={handleChipClick}
            />
          </div>
        )}
      </div>
    )
  }

  return (
    <>
    <div
      ref={canvasRef}
      onClick={onDeselectBlock}
      style={{
        position: 'absolute',
        inset: 0,
        overflow: focusedCanvas ? 'hidden' : 'auto',
        cursor: 'default',
        background: (focusedCanvas || isPanelOpen) ? 'var(--background-color)' : undefined,
        transition: 'background 0.35s cubic-bezier(0.22, 1, 0.36, 1)',
      }}
    >
      {/* ── Section 1: Header ── */}
      <HeaderSectionWrapper
        disabled={focusedCanvas || isPanelOpen}
        style={{ zIndex: 3 }}
      >
        <div style={{
          position: 'relative',
          width: '100%',
          background: 'var(--background-color)',
        }}>
          <nav aria-hidden="true" style={{
            ...dissolveStyle,
            position: 'relative',
            height: 80,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 33px',
            fontFamily: 'var(--font-family-heading)',
            WebkitFontSmoothing: 'antialiased',
          }}>
            <div style={{ flex: '1 0 0', display: 'flex' }}>
              <SquarespaceLogo />
            </div>
            <div style={{
              flex: '3 0 0',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: 32,
              height: '100%',
            }}>
              {['Products', 'Templates', 'Resources'].map((item) => (
                <span key={item} style={{
                  fontSize: 14,
                  fontWeight: 500,
                  textTransform: 'uppercase',
                  color: 'var(--color-heading)',
                  lineHeight: '1em',
                  cursor: 'default',
                }}>{item}</span>
              ))}
            </div>
            <div style={{ flex: '1 0 0', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 24 }}>
              <span style={{
                fontSize: 14,
                fontWeight: 500,
                textTransform: 'uppercase',
                color: 'var(--color-heading)',
                lineHeight: '1em',
                cursor: 'default',
              }}>Log In</span>
              <div style={{
                padding: '24px 32px',
                background: 'var(--color-heading)',
                color: 'var(--background-color)',
                fontSize: 14,
                fontWeight: 500,
                textTransform: 'uppercase',
                lineHeight: '1em',
                whiteSpace: 'nowrap',
                cursor: 'default',
              }}>
                Get Started
              </div>
            </div>
          </nav>
        </div>
      </HeaderSectionWrapper>

      {/* ── Add Section divider — between header and hero ── */}
      <div ref={(el) => { dividerWrapperRefs.current[0] = el }} data-divider="0" style={{ position: 'relative', ...dissolveStyle }}>
        <AddSectionDivider
          onClick={(e: React.MouseEvent) => onAddSectionClick?.(e, 0)}
          onPromptSubmit={(prompt: string) => onPromptSubmit(prompt, 0)}
          keepExpandedAfterSubmit
          generationHeight={390}
          generationContent={
            keepDividerOpen === 0
              ? <KeepOpenPlaceholder />
              : activeDividerIndex === 0 && (isGenerating || ideas.length > 0 || ideaError)
              ? buildGenerationContent(0, <IdeaCarousel ideas={ideas} isGenerating={isGenerating} error={ideaError} isExiting={isCarouselExiting && activeDividerIndex === 0} onDismiss={() => onCarouselExitComplete?.()} onSelectIdea={(idea) => {
                  console.log('[scroll] onSelectIdea FIRED for divider 0')
                  if (!idea.htmlContent) return
                  const sid = `idea-${Date.now()}`
                  const title = truncateTitle(idea.title || 'Section')

                  // Capture where the carousel center is in ABSOLUTE scroll coordinates
                  const wrapper = dividerWrapperRefs.current[0]
                  const scroller = canvasRef.current
                  let carouselAbsCenter = 0
                  if (wrapper && scroller) {
                    const sr = scroller.getBoundingClientRect()
                    const wr = wrapper.getBoundingClientRect()
                    // Carousel center in viewport-relative to scroller
                    const carouselViewportY = wr.top + wr.height / 2 - sr.top
                    carouselAbsCenter = carouselViewportY // this is where we want section center in viewport
                  }

                  // Instant: insert + dismiss
                  setInsertedSections(prev => [...prev, { id: sid, html: idea.htmlContent!, dividerIndex: 0, code: '', schemaValues: {}, title }])
                  onDismissIdeas(0)
                  onIdeaTransform?.(idea.htmlContent!, title, sid)

                  // Poll until section has real height, then scroll
                  const scrollToCenter = (attempt = 0) => {
                    const el = sectionRefs.current.get(sid)
                    console.log('[scroll] attempt', attempt, 'el:', !!el, 'scroller:', !!scroller, 'sid:', sid, 'refs:', Array.from(sectionRefs.current.keys()))
                    if (!el || !scroller) {
                      if (attempt < 30) setTimeout(() => scrollToCenter(attempt + 1), 100)
                      return
                    }
                    const iframe = el.querySelector('iframe')
                    let contentH = 0
                    try {
                      const doc = iframe?.contentDocument
                      if (doc) contentH = Math.max(doc.documentElement.scrollHeight, doc.body?.scrollHeight || 0)
                    } catch {}
                    if (contentH < 10 && attempt < 30) {
                      setTimeout(() => scrollToCenter(attempt + 1), 100)
                      return
                    }
                    // Section's top in absolute scroll coordinates
                    const sr = scroller.getBoundingClientRect()
                    const elAbsTop = el.getBoundingClientRect().top - sr.top + scroller.scrollTop
                    // Scroll so section center aligns with carousel center viewport position
                    const scrollTarget = elAbsTop + contentH / 2 - carouselAbsCenter
                    console.log('[scroll] attempt:', attempt, 'contentH:', contentH, 'elAbsTop:', elAbsTop, 'carouselAbsCenter:', carouselAbsCenter, 'scrollTarget:', scrollTarget, 'currentScroll:', scroller.scrollTop)
                    scroller.scrollTo({ top: Math.max(0, scrollTarget), behavior: 'smooth' })
                  }
                  scrollToCenter()
                }} />)
              : undefined
          }
        />
        {addSectionMenuDivider === 0 && addSectionMenuItems && onAddSectionMenuClose && (() => {
          const wr = dividerWrapperRefs.current[0]?.getBoundingClientRect()
          const menuLeft = wr && addSectionMenuAnchorX != null ? addSectionMenuAnchorX - wr.left : '50%'
          const menuTop = wr && addSectionMenuAnchorY != null ? addSectionMenuAnchorY - wr.top : 0
          return (
            <div style={{ position: 'absolute', left: menuLeft, top: menuTop, transform: 'translateX(-50%) translateY(calc(-100% + 3px))', zIndex: 99998 }}>
              <ToolboxDrawer
                isExiting={isAddSectionMenuExiting}
                label="Add to prompt"
                items={addSectionMenuItems}
                onClose={onAddSectionMenuClose}
                origin="bottom"
                style={{ position: 'relative', top: 'auto', right: 'auto' }}
              />
            </div>
          )
        })()}
      </div>
      {insertedSections.filter(s => s.dividerIndex === 0).map(s => (
        <InsertedSection
          key={s.id}
          sectionId={s.id}
          html={s.html}
          activeSectionId={activeSectionId}
          schema={s.id === activeSectionId ? activeSectionSchema : null}
          schemaValues={s.id === activeSectionId ? activeSectionSchemaValues : undefined}
          containerStyles={s.id === activeSectionId ? containerStylesProp : undefined}
          wrapperRef={(el) => sectionRefs.current.set(s.id, el)}
          onVisibilityChange={onSectionVisibility}
          onSelect={onSectionSelect}
          isPanelOpen={isPanelOpen}
        />
      ))}
      {insertedSections.some(s => s.dividerIndex === 0) && (
        <div style={{ position: 'relative' }}>
          <AddSectionDivider
            onClick={(e: React.MouseEvent) => onAddSectionClick?.(e, 0)}
            onPromptSubmit={(prompt: string) => onPromptSubmit(prompt, 0)}
            keepExpandedAfterSubmit
            generationHeight={390}
            generationContent={
              activeDividerIndex === 0 && (isGenerating || ideas.length > 0 || ideaError)
                ? buildGenerationContent(0, <IdeaCarousel ideas={ideas} isGenerating={isGenerating} error={ideaError} isExiting={isCarouselExiting && activeDividerIndex === 0} onDismiss={() => onCarouselExitComplete?.()} onSelectIdea={(idea) => {
                    if (!idea.htmlContent) return
                    const sid = `idea-${Date.now()}`
                    const title = truncateTitle(idea.title || 'Section')
                    setInsertedSections(prev => [...prev, { id: sid, html: idea.htmlContent!, dividerIndex: 0, code: '', schemaValues: {}, title }])
                    onDismissIdeas(0)
                    onIdeaTransform?.(idea.htmlContent!, title, sid)
                  }} />)
                : keepDividerOpen === 0
                ? <KeepOpenPlaceholder />
                : undefined
            }
          />
        </div>
      )}

      {/* ── Section 2: Hero ── */}
      <SectionWrapper
        sectionId="hero"
        sectionLabel="Text"
        onBlockPicked={onBlockPicked}
        disabled={focusedCanvas || isPanelOpen}
        style={{ zIndex: 2 }}
      >
        <div className="section-hover-zone" style={{
          position: 'relative',
          width: '100%',
          height: heroHeight,
          background: 'var(--background-color)',
          overflow: 'visible',
        }}>
          {/* Edit Section FAB — hero */}
          {!isPanelOpen && !focusedCanvas && <EditSectionFab onClick={(e) => spawnBlackConfetti(e)} />}
          {/* FE grid — inside section content, above bg, below blocks */}
          {(showGrid === 'fluid' || anyBlockDragging) && <FluidEngineGrid fadeIn={anyBlockDragging && showGrid !== 'fluid'} />}
          {/* "Adrienne" headline — Text block */}
          <BlockHover label="Text" blockId="hero-headline" draggedPosition={blockPositions['hero-headline']} onBlockDrop={setBlockPos} onDragStateChange={handleDragStateChange} disabled={focusedCanvas || isPanelOpen} canvasWidth={canvasWidth} sectionHeight={heroHeight} style={{
            ...dissolveStyle,
            position: 'absolute',
            top: feSnapTop(95, canvasWidth),
            left: 0,
            right: 0,
            height: feRowsHeight(5, canvasWidth),
            overflow: 'hidden',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <div style={{
              fontSize: 'clamp(160px, 25vw, 360px)',
              fontWeight: 500,
              letterSpacing: '-0.03em',
              color: 'var(--color-heading)',
              whiteSpace: 'nowrap',
              lineHeight: 0.88,
              userSelect: 'none',
              textAlign: 'center',
              transform: 'translateX(-1%)',
            }}>
              Adrienne
            </div>
          </BlockHover>

          {/* Body copy + See All Customers — Text block */}
          <BlockHover label="Text" blockId="hero-body" draggedPosition={blockPositions['hero-body']} onBlockDrop={setBlockPos} onDragStateChange={handleDragStateChange} disabled={focusedCanvas || isPanelOpen} canvasWidth={canvasWidth} sectionHeight={heroHeight} style={{
            ...dissolveStyle,
            position: 'absolute',
            left: 'calc(33px + 1 * (100% - 33px) / 12)',
            top: feSnapTop(heroHeight * 0.62, canvasWidth),
            width: 'calc(3 * (100% - 33px) / 12 - 33px)',
            height: feRowsHeight(3, canvasWidth),
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
          }}>
            <p style={{
              fontSize: 22,
              lineHeight: '1.2',
              color: 'var(--color-heading)',
              fontWeight: 400,
              marginBottom: 12,
            }}>
              Photographer Adrienne Raquel uses Squarespace to share her portfolio.
            </p>
            <span style={{
              fontSize: 17.5,
              fontWeight: 400,
              textTransform: 'uppercase',
              color: 'var(--color-heading)',
              textDecoration: 'underline',
              textUnderlineOffset: 3,
              cursor: 'pointer',
            }}>
              See All Customers
            </span>
          </BlockHover>

          {/* Code block — right side */}
          <div
            ref={blockRef as React.RefObject<HTMLDivElement>}
            onClick={(e) => { if (!isCodeDragging) { e.stopPropagation(); onSelectBlock() } }}
            onDoubleClick={(e) => { e.stopPropagation(); e.preventDefault(); window.getSelection()?.removeAllRanges(); onOpenIDE() }}
            onMouseEnter={() => setIsBlockHovered(true)}
            onMouseLeave={() => { if (!isCodeDragging) setIsBlockHovered(false) }}
            {...(codeBlockDraggable && !focusedCanvas ? codeDragProps : {})}
            style={isCodeDragging ? {
              position: 'absolute',
              left: codeSnappedPos.left,
              top: codeSnappedPos.top,
              width: codeBlockResolved?.width,
              height: BLOCK_H,
              overflow: 'visible',
              cursor: 'grabbing',
              userSelect: 'none',
              zIndex: 1000,
            } : {
              position: 'absolute',
              left: blockPositions['hero-code']?.left ?? 'calc(33px + 5 * (100% - 33px) / 12)',
              top: blockPositions['hero-code']?.top ?? (feSnapTop(heroHeight - heroHeight * 0.18 - BLOCK_H, canvasWidth) + feRowsHeight(2, canvasWidth) + FE_ROW_GAP),
              width: 'calc(6 * (100% - 33px) / 12 - 33px)',
              height: BLOCK_H,
              overflow: 'visible',
              cursor: codeBlockDraggable ? 'grab' : 'pointer',
              userSelect: 'none',
              transform: blockTransform ?? undefined,
              transition: blockTransform !== null
                ? 'transform 0.5s cubic-bezier(0.22, 1.12, 0.36, 1), box-shadow 0.5s ease'
                : 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.45s ease',
              boxShadow: undefined,
              zIndex: focusedCanvas ? 5 : 2,
            }}
          >
            {/* Hover/drag state */}
            {(isBlockHovered || isCodeDragging) && !isSelected && !isPanelOpen && !focusedCanvas && (
              <>
                <div style={{
                  position: 'absolute',
                  inset: 0,
                  border: '2px solid #0072f0',
                  zIndex: 2,
                  pointerEvents: 'none',
                }} />
                <div style={{
                  position: 'absolute',
                  inset: -1,
                  border: '1px solid #6ca4f4',
                  zIndex: 2,
                  pointerEvents: 'none',
                }} />
                {!isCodeDragging && <div style={{
                  position: 'absolute',
                  left: 0,
                  top: -22,
                  zIndex: 2,
                  pointerEvents: 'none',
                }}>
                  <div style={{
                    background: '#0072f0',
                    borderRadius: 9999,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    height: 16,
                    padding: '0.25px 6px 0.75px',
                  }}>
                    <img src="/assets/component-glyph.svg" alt="" style={{ width: 10, height: 10, filter: 'brightness(0) invert(1)' }} />
                    <span style={{
                      fontSize: 9.75,
                      fontWeight: 500,
                      fontFamily: 'var(--font-family-heading)',
                      textTransform: 'uppercase',
                      letterSpacing: 0.75,
                      lineHeight: '16px',
                      color: 'var(--color-heading)',
                      whiteSpace: 'nowrap',
                    }}>
                      maskMorph
                    </span>
                  </div>
                </div>}
              </>
            )}

            {/* Annotation bar — portaled to escape section stacking context */}
            {isSelected && !isPanelOpen && !focusedCanvas && !isCodeDragging && !anyBlockDragging && (
              <PortaledAnnotationBar blockRef={blockRef as React.RefObject<HTMLElement>}>
                <BlockAnnotationBar
                  key={isAnnotationExiting ? 'annotation-exit' : 'annotation'}
                  isExiting={isAnnotationExiting}
                  onOpenIDE={onOpenIDE}
                  onOpenDesignPanel={(e: React.MouseEvent) => spawnBlackConfetti(e)}
                  onDelete={(e: React.MouseEvent) => spawnBlackConfetti(e)}
                />
              </PortaledAnnotationBar>
            )}

            {/* Selection border */}
            {isSelected && !focusedCanvas && (
              <>
                <div style={{
                  position: 'absolute',
                  inset: 0,
                  border: '2px solid #0072f0',
                  zIndex: 2,
                  pointerEvents: 'none',
                }} />
                <div style={{
                  position: 'absolute',
                  inset: -1,
                  border: '1px solid #6ca4f4',
                  zIndex: 2,
                  pointerEvents: 'none',
                }} />
                {!isCodeDragging && !anyBlockDragging && HANDLE_POSITIONS.map((pos) => (
                  <div key={pos.key} style={{
                    position: 'absolute',
                    width: 10,
                    height: 10,
                    borderRadius: '50%',
                    background: '#fff',
                    border: '2px solid #0072f0',
                    zIndex: 3,
                    pointerEvents: 'none',
                    ...pos.style,
                  }} />
                ))}
              </>
            )}

          </div>

          {/* Morphing masked hero image — follows code block position */}
          <div
            style={{
              position: 'absolute',
              left: isCodeDragging ? codeSnappedPos.left : (blockPositions['hero-code']?.left ?? 'calc(33px + 5 * (100% - 33px) / 12)'),
              top: isCodeDragging ? codeSnappedPos.top : (blockPositions['hero-code']?.top ?? (feSnapTop(heroHeight - heroHeight * 0.18 - BLOCK_H, canvasWidth) + feRowsHeight(2, canvasWidth) + FE_ROW_GAP)),
              width: isCodeDragging ? codeBlockResolved?.width : 'calc(6 * (100% - 33px) / 12 - 33px)',
              height: BLOCK_H,
              pointerEvents: 'none',
              transform: isCodeDragging
                ? `translate(${codeNaturalOffset.x - (codeSnappedPos.left - (codeBlockResolved?.left ?? 0))}px, ${codeNaturalOffset.y - (codeSnappedPos.top - (codeBlockResolved?.top ?? 0))}px)`
                : blockTransform ?? undefined,
              transition: isCodeSettling
                ? 'transform 0.3s cubic-bezier(0.22, 1, 0.36, 1)'
                : isCodeDragging ? 'none' : (blockTransform !== null
                  ? 'transform 0.5s cubic-bezier(0.22, 1.12, 0.36, 1)'
                  : 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)'),
              zIndex: isCodeDragging ? 1001 : (focusedCanvas ? 4 : 2),
              filter: 'drop-shadow(0 18px 40px rgba(0,0,0,0.18))',
            }}
          >
            <div
              key={heroReloadKey}
              ref={heroMaskRef}
              className="hero-mask-entrance"
              style={{
                width: '100%',
                height: '100%',
                clipPath: 'polygon(23.6238% 25.712%, 87.2823% 18.0084%, 76.3762% 74.288%, 12.7177% 81.9916%)',
              }}
            >
              <img
                src="/assets/adrienne.png"
                alt=""
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  objectPosition: 'center 15%',
                  display: 'block',
                  transform: 'scale(1.3)',
                  transformOrigin: 'top center',
                }}
              />
            </div>
          </div>
        </div>
      </SectionWrapper>

      {/* ── Add Section divider — between hero and split ── */}
      <div ref={(el) => { dividerWrapperRefs.current[1] = el }} data-divider="1" style={{ position: 'relative', ...dissolveStyle }}>
        <AddSectionDivider
          onClick={(e: React.MouseEvent) => onAddSectionClick?.(e, 1)}
          onPromptSubmit={(prompt: string) => onPromptSubmit(prompt, 1)}
          keepExpandedAfterSubmit
          generationHeight={390}
          generationContent={
            keepDividerOpen === 1
              ? <KeepOpenPlaceholder />
              : activeDividerIndex === 1 && (isGenerating || ideas.length > 0 || ideaError)
              ? buildGenerationContent(1, <IdeaCarousel ideas={ideas} isGenerating={isGenerating} error={ideaError} isExiting={isCarouselExiting && activeDividerIndex === 1} onDismiss={() => onCarouselExitComplete?.()} onSelectIdea={(idea) => {
                  if (!idea.htmlContent) return
                  const sid = `idea-${Date.now()}`
                  const title = truncateTitle(idea.title || 'Section')

                  const wrapper = dividerWrapperRefs.current[1]
                  const scroller = canvasRef.current
                  let carouselViewportCenterY = 0
                  if (wrapper && scroller) {
                    const wr = wrapper.getBoundingClientRect()
                    const sr = scroller.getBoundingClientRect()
                    carouselViewportCenterY = wr.top + wr.height / 2 - sr.top
                  }

                  setInsertedSections(prev => [...prev, { id: sid, html: idea.htmlContent!, dividerIndex: 1, code: '', schemaValues: {}, title }])
                  onDismissIdeas(1)
                  onIdeaTransform?.(idea.htmlContent!, title, sid)

                  const scrollToCenter = (attempt = 0) => {
                    const el = sectionRefs.current.get(sid)
                    if (!el || !scroller) {
                      if (attempt < 30) setTimeout(() => scrollToCenter(attempt + 1), 100)
                      return
                    }
                    const iframe = el.querySelector('iframe')
                    let contentH = 0
                    try {
                      const doc = iframe?.contentDocument
                      if (doc) contentH = Math.max(doc.documentElement.scrollHeight, doc.body?.scrollHeight || 0)
                    } catch {}
                    if (contentH < 10 && attempt < 30) {
                      setTimeout(() => scrollToCenter(attempt + 1), 100)
                      return
                    }
                    const elTop = el.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop
                    const sectionCenterOffset = contentH / 2
                    const scrollTarget = elTop + sectionCenterOffset - carouselViewportCenterY
                    scroller.scrollTo({ top: Math.max(0, scrollTarget), behavior: 'smooth' })
                  }
                  scrollToCenter()
                }} />)
              : undefined
          }
        />
        {addSectionMenuDivider === 1 && addSectionMenuItems && onAddSectionMenuClose && (() => {
          const wr = dividerWrapperRefs.current[1]?.getBoundingClientRect()
          const menuLeft = wr && addSectionMenuAnchorX != null ? addSectionMenuAnchorX - wr.left : '50%'
          const menuTop = wr && addSectionMenuAnchorY != null ? addSectionMenuAnchorY - wr.top : 0
          return (
            <div style={{ position: 'absolute', left: menuLeft, top: menuTop, transform: 'translateX(-50%) translateY(calc(-100% + 3px))', zIndex: 99998 }}>
              <ToolboxDrawer
                isExiting={isAddSectionMenuExiting}
                label="Add to prompt"
                items={addSectionMenuItems}
                onClose={onAddSectionMenuClose}
                origin="bottom"
                style={{ position: 'relative', top: 'auto', right: 'auto' }}
              />
            </div>
          )
        })()}
      </div>
      {insertedSections.filter(s => s.dividerIndex === 1).map(s => (
        <InsertedSection
          key={s.id}
          sectionId={s.id}
          html={s.html}
          activeSectionId={activeSectionId}
          schema={s.id === activeSectionId ? activeSectionSchema : null}
          schemaValues={s.id === activeSectionId ? activeSectionSchemaValues : undefined}
          containerStyles={s.id === activeSectionId ? containerStylesProp : undefined}
          wrapperRef={(el) => sectionRefs.current.set(s.id, el)}
          onVisibilityChange={onSectionVisibility}
          onSelect={onSectionSelect}
          isPanelOpen={isPanelOpen}
        />
      ))}
      {insertedSections.some(s => s.dividerIndex === 1) && (
        <div style={{ position: 'relative' }}>
          <AddSectionDivider
            onClick={(e: React.MouseEvent) => onAddSectionClick?.(e, 1)}
            onPromptSubmit={(prompt: string) => onPromptSubmit(prompt, 1)}
            keepExpandedAfterSubmit
            generationHeight={390}
            generationContent={
              activeDividerIndex === 1 && (isGenerating || ideas.length > 0 || ideaError)
                ? buildGenerationContent(1, <IdeaCarousel ideas={ideas} isGenerating={isGenerating} error={ideaError} isExiting={isCarouselExiting && activeDividerIndex === 1} onDismiss={() => onCarouselExitComplete?.()} onSelectIdea={(idea) => {
                    if (!idea.htmlContent) return
                    const sid = `idea-${Date.now()}`
                    const title = truncateTitle(idea.title || 'Section')
                    setInsertedSections(prev => [...prev, { id: sid, html: idea.htmlContent!, dividerIndex: 1, code: '', schemaValues: {}, title }])
                    onDismissIdeas(1)
                    onIdeaTransform?.(idea.htmlContent!, title, sid)
                  }} />)
                : keepDividerOpen === 1
                ? <KeepOpenPlaceholder />
                : undefined
            }
          />
        </div>
      )}

      {/* ── Section 3: Vertical Split ── */}
      <SectionWrapper
        sectionId="split"
        sectionLabel="Text"
        onBlockPicked={onBlockPicked}
        disabled={focusedCanvas || isPanelOpen}
        style={{ zIndex: 1 }}
      >
        <div aria-hidden="true" className="section-hover-zone" style={{ ...dissolveStyle, position: 'relative', height: splitHeight }}>
          {!isPanelOpen && !focusedCanvas && <EditSectionFab onClick={(e) => spawnBlackConfetti(e)} />}
          {(showGrid === 'fluid' || anyBlockDragging) && <FluidEngineGrid fadeIn={anyBlockDragging && showGrid !== 'fluid'} />}
          <VerticalSplitSection disabled={focusedCanvas || isPanelOpen} canvasWidth={canvasWidth} sectionHeight={splitHeight} blockPositions={blockPositions} onBlockDrop={setBlockPos} onDragStateChange={handleDragStateChange} />
        </div>
      </SectionWrapper>

      {/* ── 12-Column Grid Overlay ── */}
      {showGrid === 'columns' && <GridOverlay />}
    </div>
    <Analytics />
    </>
  )
}

// ── Vertical Split Section ───────────────────────────────────────────────────

function VerticalSplitSection({ disabled = false, canvasWidth = 0, sectionHeight = 0, blockPositions = {}, onBlockDrop, onDragStateChange }: { disabled?: boolean; canvasWidth?: number; sectionHeight?: number; blockPositions?: Record<string, { left: number; top: number }>; onBlockDrop?: (id: string, left: number, top: number) => void; onDragStateChange?: (dragging: boolean) => void }) {
  return (
    <div style={{
      position: 'relative',
      width: '100%',
      height: '100%',
      background: '#fff',
      fontFamily: 'var(--font-family-heading)',
      WebkitFontSmoothing: 'antialiased',
    }}>
      {/* Description text — 4 rows tall, starts at row 1 */}
      <BlockHover label="Text" blockId="split-body" draggedPosition={blockPositions['split-body']} onBlockDrop={onBlockDrop} onDragStateChange={onDragStateChange} disabled={disabled} canvasWidth={canvasWidth} sectionHeight={sectionHeight} style={{
        position: 'absolute',
        left: 'calc(33px + 5 * (100% - 33px) / 12)',
        top: feSnapTop(feRowsHeight(2, canvasWidth) + FE_ROW_GAP, canvasWidth),
        width: 'calc(6 * (100% - 33px) / 12 - 33px)',
        height: feRowsHeight(4, canvasWidth),
        display: 'flex',
        alignItems: 'flex-end',
      }}>
        <p style={{
          fontSize: 32,
          fontWeight: 500,
          lineHeight: 1,
          color: 'var(--background-color)',
        }}>
          New York City-based photographer and art director Adrienne Raquel uses
          Squarespace to power her online presence. Adrienne's imagery is playful
          and vibrant, but it's also very meaningful.
        </p>
      </BlockHover>

      {/* Website screenshot — 8 rows tall, starts at row 4 */}
      <BlockHover label="portfolioCard" blockId="split-image" draggedPosition={blockPositions['split-image']} onBlockDrop={onBlockDrop} onDragStateChange={onDragStateChange} disabled={disabled} canvasWidth={canvasWidth} sectionHeight={sectionHeight} style={{
        position: 'absolute',
        left: 'calc(33px + 1 * (100% - 33px) / 12)',
        top: feSnapTop(feRowsHeight(7, canvasWidth) + FE_ROW_GAP * 2, canvasWidth),
        width: 'calc(6 * (100% - 33px) / 12 - 33px)',
        height: feRowsHeight(8, canvasWidth),
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}>
        <div style={{
          borderRadius: 20,
          overflow: 'hidden',
          border: '1px solid rgba(0,0,0,0.11)',
          boxShadow: '0px 24px 54px 0px rgba(186,125,125,0.17), 0px 98px 98px 0px rgba(186,125,125,0.15), 0px 220px 132px 0px rgba(186,125,125,0.09)',
          width: '100%',
        }}>
          <img
            src="/adrienne-diary.png"
            alt="Adrienne Raquel's portfolio website"
            style={{
              width: '100%',
              height: 'auto',
              display: 'block',
            }}
          />
        </div>
      </BlockHover>

      {/* Link — 1 row tall, after image block */}
      <BlockHover label="Text" blockId="split-link" draggedPosition={blockPositions['split-link']} onBlockDrop={onBlockDrop} onDragStateChange={onDragStateChange} disabled={disabled} canvasWidth={canvasWidth} sectionHeight={sectionHeight} style={{
        position: 'absolute',
        left: 'calc(33px + 5 * (100% - 33px) / 12)',
        top: feSnapTop(feRowsHeight(16, canvasWidth) + FE_ROW_GAP * 2, canvasWidth),
        width: 'calc(6 * (100% - 33px) / 12 - 33px)',
        height: feRowsHeight(1, canvasWidth),
        display: 'flex',
        alignItems: 'center',
      }}>
        <span
          style={{
            fontSize: 32,
            fontWeight: 500,
            lineHeight: 1,
            color: 'var(--background-color)',
            textDecoration: 'underline',
            textDecorationSkipInk: 'none',
            cursor: 'default',
            display: 'inline-block',
          }}
        >
          ADRIENNERAQUEL.COM →
        </span>
      </BlockHover>
    </div>
  )
}

// ── Shader-wrapped divider — plays a subtle ripple when sections split ────────

function ExpandShaderEffect() {
  const initedRef = useRef(false)

  return (
    <canvas
      ref={(canvas) => {
        if (!canvas || initedRef.current) return
        initedRef.current = true
        const p = canvas.parentElement
        const w = p?.clientWidth || 1400
        const h = p?.clientHeight || 500
        canvas.width = w
        canvas.height = h
        const gl = canvas.getContext('webgl2')
        if (gl) initShader(gl, w, h)
      }}
      style={{ display: 'block', width: '100%', height: '100%' }}
    />
  )
}

// Standalone shader init — single radial burst then fade to gray
function initShader(gl: WebGL2RenderingContext, w: number, h: number, onComplete?: () => void): () => void {
  const vsSrc = `#version 300 es
precision mediump float;
layout(location=0) in vec4 a_position;
void main(){gl_Position=a_position;}`

  const fsSrc = `#version 300 es
precision mediump float;
uniform float u_time;
uniform vec2 u_resolution;
out vec4 fragColor;
void main(){
  float t=u_time;
  vec2 uv=(gl_FragCoord.xy-0.5*u_resolution.xy)/min(u_resolution.x,u_resolution.y);
  float d=length(uv);

  // Expanding ring: radius grows outward over time
  float radius=t*0.8; // ring expands outward fast
  float ring=1.0-smoothstep(radius-0.08,radius,d); // sharp leading edge
  ring*=smoothstep(0.0,radius*0.5,d); // hollow center (already passed)

  // Fade out the whole effect over time
  float fade=1.0-smoothstep(0.8,2.5,t);
  float shape=ring*fade;

  // Bayer 4x4 dithering
  int bayer[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5);
  vec2 px=gl_FragCoord.xy/3.0;
  ivec2 p=ivec2(mod(px,4.0));
  float dith=float(bayer[p.y*4+p.x])/16.0-0.5;
  float res=step(0.5,shape+dith);

  // Gray on gray
  vec3 bg=vec3(0.906); // #E7E7E7
  vec3 fg=vec3(0.82);  // slightly darker
  vec3 c=mix(bg,fg,res*0.5);
  fragColor=vec4(c,1.0);
}`

  const vs = gl.createShader(gl.VERTEX_SHADER)!
  gl.shaderSource(vs, vsSrc); gl.compileShader(vs)
  const fs = gl.createShader(gl.FRAGMENT_SHADER)!
  gl.shaderSource(fs, fsSrc); gl.compileShader(fs)
  const prog = gl.createProgram()!
  gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.error(gl.getProgramInfoLog(prog)); return () => {} }

  const buf = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buf)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  gl.viewport(0, 0, w, h)

  const uTime = gl.getUniformLocation(prog, 'u_time')
  const uRes = gl.getUniformLocation(prog, 'u_resolution')
  const start = performance.now()

  const render = () => {
    const elapsed = (performance.now() - start) / 1000
    if (elapsed > 3) {
      gl.clearColor(0.906, 0.906, 0.906, 1.0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.deleteProgram(prog)
      onComplete?.()
      return
    }
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.useProgram(prog)
    if (uTime) gl.uniform1f(uTime, elapsed)
    if (uRes) gl.uniform2f(uRes, w, h)
    gl.drawArrays(gl.TRIANGLES, 0, 6)
    raf = requestAnimationFrame(render)
  }
  let raf = requestAnimationFrame(render)
  return () => cancelAnimationFrame(raf)
}

// ── Component placeholder ─────────────────────────────────────────────────────

function EditSectionFab({ onClick }: { onClick: (e: React.MouseEvent) => void }) {
  const [hovered, setHovered] = useState(false)
  return (
    <div
      className="edit-section-fab"
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        position: 'absolute',
        top: 14,
        right: 14,
        zIndex: 3,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: 40,
        padding: '0 20px',
        background: '#FAFAFA',
        border: '1px solid #E7E7E7',
        borderRadius: 11,
        boxShadow: '0px 0px 1px 0px rgba(0,0,0,0.08), 0px 4px 16px 0px rgba(0,0,0,0.12)',
        cursor: 'pointer',
        overflow: 'hidden',
        opacity: 0,
        transform: 'translateY(-4px)',
        transition: 'opacity 0.15s ease, transform 0.3s cubic-bezier(0.22, 1, 0.36, 1)',
        pointerEvents: 'none',
      }}
    >
      {/* Inset hover fill */}
      <div style={{
        position: 'absolute',
        inset: 3,
        borderRadius: 8,
        background: 'rgba(0,0,0,0.05)',
        opacity: hovered ? 1 : 0,
        transition: 'opacity 0.15s ease',
        pointerEvents: 'none',
      }} />
      <div style={{ position: 'relative', width: 14, height: 14, marginRight: 10, color: '#0E0E0E' }}>
        <EditIcon />
      </div>
      <span style={{
        position: 'relative',
        fontFamily: 'Clarkson, "Helvetica Neue", Helvetica, Arial, sans-serif',
        fontWeight: 600,
        fontSize: 12,
        lineHeight: '22px',
        letterSpacing: 0.5,
        textTransform: 'uppercase',
        color: '#0E0E0E',
        whiteSpace: 'nowrap',
      }}>
        Edit Section
      </span>
    </div>
  )
}

function InsertedSection({ sectionId, html, activeSectionId, isPanelOpen: panelOpen = false, schema, schemaValues, containerStyles, wrapperRef, onVisibilityChange, onSelect }: {
  sectionId: string
  html: string
  activeSectionId?: string | null
  isPanelOpen?: boolean
  schema?: import('./types/schema-extensions').TabbedComponentSchema | null
  schemaValues?: Record<string, unknown>
  containerStyles?: import('./types/schema-extensions').ContainerStyles
  wrapperRef?: (el: HTMLDivElement | null) => void
  onVisibilityChange?: (sectionId: string, isVisible: boolean) => void
  onSelect?: (sectionId: string) => void
}) {
  const isActive = sectionId === activeSectionId
  const isEditorOpen = isActive && panelOpen
  const ref = useRef<HTMLIFrameElement>(null)
  const observerRef = useRef<HTMLDivElement | null>(null)
  const [height, setHeight] = useState(0)
  const measured = height > 0

  // IntersectionObserver — dismiss editor when section is < 10% visible
  useEffect(() => {
    const el = observerRef.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => onVisibilityChange?.(sectionId, entry.isIntersecting),
      { threshold: 0.2 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [sectionId, onVisibilityChange])

  // Height measurement — measure once on load, then periodically for image/font settling
  useEffect(() => {
    const iframe = ref.current
    if (!iframe) return

    const measureHeight = () => {
      try {
        const doc = iframe.contentDocument
        if (!doc) return
        // Read the first <section>'s height if it exists, otherwise use body
        const section = doc.querySelector('section')
        const h = section
          ? section.getBoundingClientRect().height
          : Math.max(doc.documentElement.scrollHeight, doc.body?.scrollHeight || 0)
        if (h > 10) setHeight(Math.ceil(h))
      } catch { /* cross-origin or not ready */ }
    }

    // Measure on load
    const onLoad = () => measureHeight()
    iframe.addEventListener('load', onLoad)

    // Also measure a few times after load for images/fonts that load async
    const timers = [500, 1000, 2000, 4000].map(delay =>
      setTimeout(measureHeight, delay)
    )

    return () => {
      iframe.removeEventListener('load', onLoad)
      timers.forEach(clearTimeout)
    }
  }, [])

  // Apply schema value changes by rebuilding the iframe srcDoc
  // This is more reliable than postMessage+CSS vars because it handles text, colors, and images
  const appliedSchemaRef = useRef<string>('')
  useEffect(() => {
    if (!isActive || !schema || !schemaValues) return
    const iframe = ref.current
    if (!iframe) return

    // Build a modified HTML with schema values applied
    // Strategy: use cssProperty for CSS var injection, string replacement only for text fields
    let modifiedHtml = html
    const cssVarOverrides: string[] = []

    for (const [key, field] of Object.entries(schema)) {
      const newValue = schemaValues[key]
      if (newValue === undefined) continue
      const tField = field as import('./types/schema-extensions').TabbedSchemaField
      const defaultStr = String(field.defaultValue)
      const newStr = String(newValue)
      if (defaultStr === newStr) continue

      if (tField.cssProperty) {
        // Inject via CSS custom property (works if HTML uses var(--schema-*))
        cssVarOverrides.push(`${tField.cssProperty}: ${newStr};`)
      }
      // Always do string replacement as fallback (original HTML uses hardcoded values)
      if (defaultStr.length > 1) {
        modifiedHtml = modifiedHtml.split(defaultStr).join(newStr)
      }
    }

    // Inject CSS var overrides into the HTML
    if (cssVarOverrides.length > 0) {
      const overrideStyle = `<style>:root { ${cssVarOverrides.join(' ')} }</style>`
      modifiedHtml = modifiedHtml.replace('</head>', overrideStyle + '</head>')
      if (!modifiedHtml.includes('</head>')) {
        modifiedHtml = overrideStyle + modifiedHtml
      }
    }

    // Only update if something actually changed
    const signature = JSON.stringify(schemaValues)
    if (signature !== appliedSchemaRef.current && Object.keys(schemaValues).length > 0) {
      appliedSchemaRef.current = signature
      iframe.srcdoc = wrapSrcdoc(modifiedHtml)
      // The continuous rAF measurement loop handles height updates automatically
    }
  }, [isActive, schema, schemaValues, html])

  // Extract section background from HTML for padding area
  const sectionBg = React.useMemo(() => {
    const bgMatch = html.match(/background(?:-color)?\s*:\s*([^;"]+)/i)
    return bgMatch?.[1]?.trim() || '#FFFFFF'
  }, [html])

  // Cache container styles so they persist after editor dismissal
  const cachedStyles = useRef<import('./types/schema-extensions').ContainerStyles | null>(null)
  if (isActive && containerStyles) {
    cachedStyles.current = { ...containerStyles }
  }
  const appliedStyles = isActive ? containerStyles : cachedStyles.current

  const wrapperStyle: React.CSSProperties = {
    width: '100%',
    position: 'relative',
    background: sectionBg,
  }

  if (appliedStyles) {
    if (appliedStyles.paddingBlock > 0 || appliedStyles.paddingInline > 0) {
      wrapperStyle.padding = `${appliedStyles.paddingBlock}px ${appliedStyles.paddingInline}px`
    }
    const transform = buildContainerTransform(appliedStyles)
    if (transform !== 'none') wrapperStyle.transform = transform
    wrapperStyle.transformOrigin = anchorToTransformOrigin(appliedStyles.anchor)
  }

  // Iframe fades in after height is measured; FAB stays visible immediately
  const iframeOpacity = measured ? (appliedStyles && appliedStyles.opacity < 100 ? appliedStyles.opacity / 100 : 1) : 0

  return (
    <div ref={(el) => { observerRef.current = el; wrapperRef?.(el) }} className="inserted-section section-hover-zone" style={wrapperStyle}>
      <iframe
        ref={ref}
        srcDoc={wrapSrcdoc(html)}
        scrolling="no"
        style={{
          border: 'none',
          width: '100%',
          height,
          display: 'block',
          overflow: 'hidden',
          opacity: iframeOpacity,
          transition: 'opacity 0.3s ease',
        }}
        title="Generated section"
      />
      {/* Dismiss overlay — when editor is open, clicks bubble to canvas onDeselectBlock → dismisses panel */}
      {isEditorOpen && (
        <div style={{ position: 'absolute', inset: 0, zIndex: 2, cursor: 'default' }} />
      )}
      {/* Edit Section FAB — top-right, hidden when editor is open for this section */}
      {!isEditorOpen && (
        <EditSectionFab onClick={() => { onSelect?.(sectionId) }} />
      )}
    </div>
  )
}

function ComponentPlaceholder() {
  return (
    <div style={{
      width: '100%',
      height: '100%',
      background: '#d4a099',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative',
      overflow: 'hidden',
    }}>
      <img
        src={ADRIENNE_PHOTO}
        alt=""
        style={{
          width: '150%',
          height: '150%',
          objectFit: 'cover',
          objectPosition: '55% 25%',
          display: 'block',
        }}
      />
    </div>
  )
}
// CACHE_BUST 1774664742
