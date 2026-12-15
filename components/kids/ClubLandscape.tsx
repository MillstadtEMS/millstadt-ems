// A continuous skyline behind the wordmark and truck. The road's shallow
// arc anchors the wheels without shrinking the town to fit narrow phones.
export default function ClubLandscape() {
  return (
    <svg className="club-hills" viewBox="0 0 1440 260" aria-hidden="true" preserveAspectRatio="none">
      <defs>
        <g id="club-oak">
          <path d="M-5 0V-54H5V0" fill="#7a4529" />
          <path d="M1-25C-56-18-44-86-14-79Q6-112 23-76C56-70 46-14 1-25" fill="#16a479" />
          <path d="M-35-52C-34-72-21-78-13-77Q4-108 22-74Q-12-78-6-50Q-18-60-35-52" fill="#97e14c" />
        </g>
        <g id="club-house">
          <path d="M-30 0V-42L0-68L30-42V0Z" fill="#fff5cc" />
          <path d="M-36-40L-1-70L35-40" fill="none" stroke="#ee6745" strokeWidth="10" strokeLinejoin="round" />
          <path d="M-9 0V-25H9V0" fill="#5d93b6" />
        </g>
      </defs>
      <path fill="#74ce93" d="M0 100 Q140 49 368 144T880 125T1440 66V260H0Z" />
      <path fill="#51bc83" d="M0 142Q184 173 382 150T777 132T1440 147V260H0Z" />
      <g>
        <use href="#club-house" transform="translate(100 161) scale(.85)" />
        <use href="#club-house" transform="translate(45 165) scale(1.2)" />
        <use href="#club-oak" transform="translate(7 176) scale(1.45)" />
        <use href="#club-oak" transform="translate(115 185)" />
        <use href="#club-oak" transform="translate(220 202) scale(.74)" />
        <use href="#club-oak" transform="translate(654 180) scale(.66)" />
        <use href="#club-oak" transform="translate(676 171) scale(.9)" />
        <use href="#club-house" transform="translate(1385 143)" />
        <use href="#club-oak" transform="translate(1340 167) scale(.87)" />
        <use href="#club-oak" transform="translate(1435 146) scale(1.42)" />
      </g>
      <path fill="#a4de45" d="M0 148 Q260 192 535 159Q850 102 1265 151L1440 125V260H0Z" />
      <path fill="#71cc45" d="M0 183Q180 150 465 179T1100 156T1440 142V260H0Z" />
      <path fill="#537392" stroke="#fdfbe4" strokeWidth="7" d="M-10 247Q610 102 1450 190V300H-10Z" />
      <path fill="none" stroke="#ffe290" strokeWidth="7" strokeDasharray="84 54" d="M155 261Q778 140 1450 230" />
    </svg>
  );
}
