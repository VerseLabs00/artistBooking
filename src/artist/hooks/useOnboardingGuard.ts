import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

// Artists who finished onboarding but haven't paid yet are allowed to browse the
// site (their profile stays hidden). Don't keep bouncing them back to /payment.
const PAYMENT_STEP_ALLOWED_PATHS = ['/payment', '/payment/success', '/payment/cancel', '/login'];

/**
 * Redirects artists who haven't completed onboarding back to the step they left off at.
 * Call this at the top of any protected page (artistHome, account, editProfile, etc.).
 *
 * Note: the payment step is advisory. Once an artist reaches /payment they can press
 * "Continue without paying", so we never force-redirect away from the pages they land on
 * after that — otherwise they could never browse the site.
 */
export function useOnboardingGuard() {
    const navigate = useNavigate();

    useEffect(() => {
        let cancelled = false;

        api.get('/onboarding/status')
            .then(({ data }) => {
                if (cancelled) return;

                if (!data.basic_info_done) {
                    navigate('/information', { replace: true });
                } else if (!data.verification_done) {
                    navigate('/verification', { replace: true });
                } else if (!data.talent_done) {
                    navigate('/talent', { replace: true });
                } else if (!data.payment_done) {
                    // Only prompt for payment when the artist is not already browsing.
                    // This lets them use "Continue without paying" and stay on the site.
                    const onPaymentPath = PAYMENT_STEP_ALLOWED_PATHS.some(
                        (p) => window.location.pathname === p || window.location.pathname.startsWith(`${p}/`)
                    );

                    if (!onPaymentPath && !window.sessionStorage.getItem('artist_skipped_payment')) {
                        navigate('/payment', { replace: true });
                    }
                }
                // all done — stay on the current page
            })
            .catch(() => {
                // If the endpoint isn't available (e.g. 404), don't block the page.
            });

        return () => { cancelled = true; };
    }, [navigate]);
}