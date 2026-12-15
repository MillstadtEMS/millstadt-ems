import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";
import styles from "./guide.module.css";

export const metadata = {
  title: "Play together | Millstadt EMS Kids Club",
  description: "Try a short game with your child and use the stories to ask questions about ambulance rides, helpers and hospital visits.",
};

const ideas = [
  ["shadow","Shadow Match","Look for the handle or the wheels. Ask your child to point to the part that gave it away. Try it again with a toy and a flashlight."],
  ["math-rig","Measure the Rig","Line up blocks under the ambulance. Then measure a favorite toy with blocks, keeping them side by side with no gaps."],
  ["words-clap","Clap Along","Say an ambulance word slowly and clap the parts. Let your child pick the next word and lead you."],
  ["maps-jam","Garage Jam","Pause before moving a car. Ask, “Where will the ambulance go if we move this one?” Let your child test the idea."],
  ["team-tour","Station Interview","Take turns asking the paramedic, dispatcher, firefighter, police officer, nurse and doctor questions. Ask, “What would you want them to explain?”"],
  ["clinic-voice","My Visit, My Voice","Practice saying, “I’m worried” or “Can you show me first?” Talk about who your child would like beside them."],
] as const;

const guides = [
  ["Harvard Center on the Developing Child", "Games for memory, planning and self-control", "https://developingchild.harvard.edu/resources/handouts-tools/activities-guide-enhancing-and-practicing-executive-function-skills/"],
  ["Institute of Education Sciences", "Counting, shapes and measurement", "https://ies.ed.gov/ncee/wwc/PracticeGuide/18"],
  ["Institute of Education Sciences", "Speech sounds, letters and reading", "https://ies.ed.gov/ncee/wwc/PracticeGuide/21"],
  ["American Academy of Pediatrics", "How to use shared play for communication", "https://www.healthychildren.org/English/family-life/power-of-play/Pages/how-shared-play-can-build-communication-skills.aspx"],
  ["American Academy of Pediatrics", "What to expect when you call 911", "https://www.healthychildren.org/English/health-issues/injuries-emergencies/Pages/Calling-911-How-and-When-to-Call-for-Help.aspx"],
  ["CDC", "Making shots less stressful", "https://www.cdc.gov/vaccines-children/before-during-after-shots/less-stress.html"],
  ["National Center for Missing & Exploited Children", "KidSmartz personal safety activities", "https://www.missingkids.org/education/kidsmartz"],
];

export default function Grownups() {
  return <article className={styles.guide}>
    <p className={styles.label}><BookOpen aria-hidden /> For grown-ups</p>
    <h1 className="club-heading">Play together</h1>
    <p>Try one short round with your child. Let them choose the game, explain a move and try again. For a child who isn’t reading yet, start with the pictures in <Link href="/kids-club/games#first">First puzzles</Link>. Many games have a Listen button when an English voice is available on your device.</p>
    <h2>Take a game off the screen</h2>
    <ul className={styles.ideas}>{ideas.map(([id,title,tip])=><li key={id}>
      <Link href={"/kids-club/games#"+id}>{title}<ArrowRight size={20} aria-hidden /></Link><p>{tip}</p>
    </li>)}</ul>
    <h2>Talking about helpers</h2>
    <p>Our stories show possible ways an ambulance crew works with people at a scene and at the hospital. Jobs and visits vary. Ask what each person did to help and whether your child has a question. A child can feel uncertain, decline a hug, speak up about discomfort or ask for a trusted grown-up. Wearing a uniform doesn’t change that.</p>
    <p>Before a shot, be honest that it may pinch or sting. Ask what might help, like holding a hand, bringing a favorite toy or looking away. It’s okay to cry. Ask your child’s care team what to expect at their visit.</p>
    <p>Use a paper phone or our <Link href="/kids-club/games#call">pretend call</Link> to practice. The game cannot send help. For a real emergency, call 911.</p>
    <h2>What informed these games</h2>
    <p>We used the guides below to choose skills and conversation starters. These games haven’t been tested for effects on intelligence or trust. Stars show which games a child has finished.</p>
    <ul className={styles.sources}>{guides.map(([source,label,href])=><li key={href}><a href={href} target="_blank" rel="noopener noreferrer">{label}<span className="sr-only"> (opens in a new tab)</span></a><small>{source}</small></li>)}</ul>
    <Link className="club-btn" href="/kids-club/games">Play a game <ArrowRight aria-hidden /></Link>
  </article>;
}
