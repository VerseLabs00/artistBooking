import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { CheckCircle, XCircle, Clock, Loader2 } from "lucide-react";
import stage from "../../../../public/bg-login.png";
import api from "../../api/axios";

const PaymentResult: React.FC = () => {
    const navigate = useNavigate();
    const { pathname } = useLocation();
    const cancelled = pathname.includes("cancel");
    const [status, setStatus] = useState<string | null>(null);
    const [loading, setLoading] = useState(!cancelled);

    useEffect(() => {
        window.scrollTo(0, 0);
        if (cancelled) return;
        api.get("/onboarding/payment")
            .then(({ data }) => setStatus(data.payment_status))
            .catch(() => setStatus(null))
            .finally(() => setLoading(false));
    }, [cancelled]);

    return (
        <div
            className="min-h-screen flex items-center justify-center p-4 bg-cover bg-center"
            style={{ backgroundImage: `url(${stage})`, fontFamily: "'Fraunces', serif" }}
        >
            <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-10 text-center">
                {cancelled ? (
                    <>
                        <div className="w-20 h-20 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-6">
                            <XCircle className="w-10 h-10 text-red-500" />
                        </div>
                        <h2 className="text-2xl font-bold text-gray-900 mb-2">Payment cancelled</h2>
                        <p className="text-sm text-gray-500 mb-8">
                            Your payment was not completed. You can try again whenever you're ready.
                        </p>
                    </>
                ) : loading ? (
                    <>
                        <Loader2 className="w-12 h-12 text-gray-300 animate-spin mx-auto mb-6" />
                        <h2 className="text-xl font-bold text-gray-900 mb-2">Confirming payment…</h2>
                        <p className="text-sm text-gray-500">Please wait a moment.</p>
                    </>
                ) : status === "paid" || status === "approved" ? (
                    <>
                        <div className="w-20 h-20 rounded-full bg-green-50 flex items-center justify-center mx-auto mb-6">
                            <CheckCircle className="w-10 h-10 text-green-500" />
                        </div>
                        <h2 className="text-2xl font-bold text-gray-900 mb-2">Payment successful</h2>
                        <p className="text-sm text-gray-500 mb-8">
                            Our team will review your payment shortly. Your profile stays hidden until
                            an admin approves your account.
                        </p>
                    </>
                ) : (
                    <>
                        <div className="w-20 h-20 rounded-full bg-amber-50 flex items-center justify-center mx-auto mb-6">
                            <Clock className="w-10 h-10 text-amber-500" />
                        </div>
                        <h2 className="text-2xl font-bold text-gray-900 mb-2">Waiting for payment</h2>
                        <p className="text-sm text-gray-500 mb-8">
                            We haven't confirmed your payment yet. If you completed it, please wait a
                            moment and check back.
                        </p>
                    </>
                )}

                <div className="flex flex-col gap-3">
                    <button
                        onClick={() => navigate("/payment")}
                        className="w-full border border-gray-200 text-gray-700 py-3 rounded-full font-medium hover:bg-gray-50 transition"
                    >
                        Back to payment
                    </button>
                    <button
                        onClick={() => navigate("/artistHome")}
                        className="w-full bg-red-600 hover:bg-red-700 text-white py-3 rounded-full font-medium transition"
                    >
                        Go to dashboard →
                    </button>
                </div>
            </div>
        </div>
    );
};

export default PaymentResult;