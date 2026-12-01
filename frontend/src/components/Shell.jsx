import Header from './Header';
import Footer from './Footer';
import { DemoBanner } from './DemoLogin';

// Standard page frame: header, main landmark, optional footer.
export default function Shell({ children, footer = true, demoBanner = true, className = '' }) {
  return (
    <>
      {demoBanner && <DemoBanner />}
      <Header />
      <main id="main" className={`flex-1 ${className}`}>
        {children}
      </main>
      {footer && <Footer />}
    </>
  );
}
