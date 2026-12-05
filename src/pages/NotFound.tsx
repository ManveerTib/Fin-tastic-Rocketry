import { Link } from 'react-router-dom';
import { PageHero } from '../components/ui/Ui';

export default function NotFound() {
  return (
    <>
      <PageHero index="404" label="OFF COURSE" lines={[{ text: 'Page not' }, { text: 'found.', outline: true }]}>
        <p className="lede">That page does not exist or has moved.</p>
        <Link to="/" className="arrow-link arrow-link--lg">BACK TO HOME</Link>
      </PageHero>
    </>
  );
}
