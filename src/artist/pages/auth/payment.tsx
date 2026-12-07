import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CreditCard, CheckCircle, AlertCircle, ShieldCheck, Clock } from "lucide-react";
import stage from "../../../../public/bg-login.png";
import api from "../../api/axios";

interface PaymentInfo {
    amount: number;
    currency: string;
    payment_status: string | null;
    order_id: string | null;
    paid_at: string | null;
    payment_approved: boolean;
}

function submitToPayHere(payhere: Record<string, string>) {
    const form = document.createElement("form");
    form.method = "POST";
    form.action = payhere.checkout_url;
    Object.entries(payhere).forEach(([key, value]) => {
        if (key === "checkout_url") return;
        const input = document.createElement("input");
        input.type = "hidden";
        input.name = key;
        input.value = String(value);
        form.appendChild(input);
    });
    document.body.appendChild(form);
    form.submit();
}

const Payment: React.FC = () => {
    const navigate = useNavigate();
    const [info, setInfo] = useState<PaymentInfo | null>(null);
    const [loading, setLoading] = useState(true);
    const [paying, setPaying] = useState(false);
    const [error, setError] = useState("");

    const loadStatus = () => {
        setLoading(true);
        api.get("/onboarding/payment")
            .then(({ data }) => setInfo(data))
            .catch(() => setInfo(null))
            .finally(() => setLoading(false));
    };

    useEffect(() => {
        window.scrollTo(0, 0);
        loadStatus();
    }, []);

    const handlePay = async () => {
        setError("");
        setPaying(true);
        try {
            const { data } = await api.post("/onboarding/payment/initiate");
            if (data.payhere) {
                submitToPayHere(data.payhere as unknown as Record<string, string>);
                return;
            }
            // Already paid (awaiting approval) or another non-checkout response
            setError(data.message || "Payment could not be started.");
            setPaying(false);
            loadStatus();
        } catch (err: unknown) {
            const apiMessage = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
            setError(apiMessage || 'Failed to start payment. Please try again.')
            setPaying(false)
        }
    };

    const isPaid = info?.payment_status === "paid" || info?.payment_status === "approved";
    const isApproved = info?.payment_approved === true;

    return (
        <div
            className="min-h-screen flex items-center justify-center p-2 sm:p-6 bg-cover bg-center"
            style={{ backgroundImage: `url(${stage})`, fontFamily: "'Fraunces', serif" }}
        >
            <div className="relative w-full max-w-6xl min-h-[90vh] bg-white rounded-2xl shadow-2xl overflow-hidden">
                <div onClick={() => navigate("/talent")} className="absolute top-4 right-4 sm:top-6 sm:right-8 text-xs sm:text-sm font-medium cursor-pointer flex items-center gap-2 z-20">
                    ← Back
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 h-full">
                    {/* LEFT */}
                    <div className="hidden md:flex relative p-10 lg:p-16 flex-col justify-center h-full">
                        <div className="absolute inset-0 bg-white" />
                        <div className="relative z-10">
                            <h1 className="text-4xl lg:text-5xl font-semibold leading-tight">
                                One last<br />step
                            </h1>
                            <p className="mt-6 max-w-md leading-relaxed text-gray-600">
                                Pay the one-time registration fee to activate your artist account.
                                Once our team confirms your payment, your profile goes live and
                                customers can find and book you.
                            </p>
                            <div className="mt-8 space-y-2 text-sm text-gray-600">
                                <div className="flex items-center gap-2">
                                    <ShieldCheck className="w-4 h-4 text-green-600" /> Secure payment via PayHere
                                </div>
                                <div className="flex items-center gap-2">
                                    <Clock className="w-4 h-4 text-amber-500" /> Account goes live after admin approval
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* RIGHT */}
                    <div className="p-6 sm:p-10 lg:p-16 h-full overflow-y-auto scroll-smooth">
                        <div className="flex items-center gap-3 sm:gap-4 text-xs sm:text-sm mb-8 flex-wrap">
                            {["Basic Info", "Verification", "Talent Show Case", "Registration Fee"].map((label, i) => (
                                <div key={label} className="flex items-center gap-2 font-medium text-red-600">
                                    <div className="w-5 h-5 rounded-full border border-red-600 flex items-center justify-center text-xs">
                                        {i < 3 ? "✓" : 4}
                                    </div>
                                    {label}
                                </div>
                            ))}
                        </div>

                        {loading ? (
                            <div className="flex items-center justify-center py-20 text-gray-400 text-sm">Loading…</div>
                        ) : isApproved ? (
                            <div className="flex flex-col items-center justify-center text-center py-10">
                                <div className="w-20 h-20 rounded-full bg-green-50 flex items-center justify-center mb-6">
                                    <CheckCircle className="w-10 h-10 text-green-500" />
                                </div>
                                <h2 className="text-2xl font-bold text-gray-900 mb-2">You're all set!</h2>
                                <p className="text-sm text-gray-500 mb-8 max-w-xs">
                                    Your registration is approved and your profile is now live on the platform.
                                </p>
                                <button
                                    onClick={() => navigate("/artistHome")}
                                    className="w-full sm:w-auto bg-red-600 hover:bg-red-700 text-white px-8 py-3 rounded-full font-medium transition"
                                >
                                    Go to my dashboard →
                                </button>
                            </div>
                        ) : isPaid ? (
                            <div className="flex flex-col items-center justify-center text-center py-10">
                                <div className="w-20 h-20 rounded-full bg-amber-50 flex items-center justify-center mb-6">
                                    <Clock className="w-10 h-10 text-amber-500" />
                                </div>
                                <h2 className="text-2xl font-bold text-gray-900 mb-2">Payment received</h2>
                                <p className="text-sm text-gray-500 mb-8 max-w-sm">
                                    Thanks! Your registration fee has been received. Our team will review
                                    it shortly. You can explore the site while you wait — your profile stays
                                    hidden until it's approved.
                                </p>
                                <button
                                    onClick={() => navigate("/artistHome")}
                                    className="w-full sm:w-auto bg-red-600 hover:bg-red-700 text-white px-8 py-3 rounded-full font-medium transition"
                                >
                                    Explore the site →
                                </button>
                            </div>
                        ) : (
                            <>
                                <h2 className="text-xl font-semibold mb-2">Registration fee</h2>
                                <p className="text-gray-600 text-sm mb-8">
                                    A one-time fee to activate your artist account.
                                </p>

                                {error && (
                                    <div className="mb-4 flex items-start gap-2 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-2">
                                        <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" /> {error}
                                    </div>
                                )}

                                <div className="bg-gray-50 rounded-2xl p-6 mb-8 text-center">
                                    <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-2">Amount to pay</p>
                                    <p className="text-4xl font-black text-gray-900">
                                        {info?.currency || "LKR"} {(info?.amount ?? 0).toLocaleString()}
                                    </p>
                                    <p className="text-xs text-gray-400 mt-2">One-time · Non-refundable</p>
                                </div>

                                <button
                                    onClick={handlePay}
                                    disabled={paying}
                                    className="w-full bg-red-600 hover:bg-red-700 text-white py-4 rounded-full font-semibold transition disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                >
                                    <CreditCard className="w-5 h-5" />
                                    {paying ? "Redirecting to PayHere…" : "Pay Registration Fee"}
                                </button>

                                <div className="mt-3">
                                    <button
                                        onClick={() => {
                                            sessionStorage.setItem('artist_skipped_payment', '1')
                                            navigate('/artistHome')
                                        }}
                                        disabled={paying}
                                        className="w-full border border-gray-300 text-gray-700 py-4 rounded-full font-semibold transition hover:bg-gray-50 disabled:opacity-60 disabled:cursor-not-allowed"
                                    >
                                        Continue without paying
                                    </button>
                                </div>
                                <p className="text-[11px] text-gray-400 text-center mt-4">
                                    You can explore the site now. Your profile stays hidden from customers
                                    until you pay the registration fee and an admin approves it.
                                </p>
                            </>
                        )}

                        <div className="mt-8 pt-6 border-t border-gray-100">
                            <p className="text-sm font-medium">Step 4 of 4</p>
                            <p className="text-xs text-gray-500">Complete the registration fee to activate your account</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Payment;