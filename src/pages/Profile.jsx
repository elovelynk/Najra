import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../firebase/config";
import {
  Container, Paper, Typography, Button, Alert, CircularProgress, Box, Divider
} from "@mui/material";

const Profile = () => {
  const { currentUser, userRole, userData } = useAuth();
  const [subscriptionActive, setSubscriptionActive] = useState(false);
  const [loading, setLoading] = useState(true);
  const [paymentProcessing, setPaymentProcessing] = useState(false);

  useEffect(() => {
    const checkSubscription = async () => {
      if (userRole !== "teacher") {
        setLoading(false);
        return;
      }
      const userDoc = await getDoc(doc(db, "users", currentUser.uid));
      if (userDoc.exists()) {
        const data = userDoc.data();
        const expiry = data.subscriptionExpiry?.toDate();
        if (expiry && expiry > new Date()) {
          setSubscriptionActive(true);
        }
      }
      setLoading(false);
    };
    checkSubscription();
  }, [currentUser.uid, userRole]);

  const initiatePayment = async () => {
    setPaymentProcessing(true);
    const amount = 5000; // ₦5,000 = 5000 kobo
    const txRef = `${currentUser.uid}_${Date.now()}`;
    const redirectUrl = `${window.location.origin}/profile?tx_ref=${txRef}`;

    // Call your Cloud Function to generate hash and redirect URL
    try {
      const response = await fetch(
        "https://us-central1-YOUR_PROJECT_ID.cloudfunctions.net/getInterswitchHash",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            merchantId: process.env.REACT_APP_INTERSWITCH_MERCHANT_ID,
            payItemId: process.env.REACT_APP_INTERSWITCH_PAY_ITEM_ID,
            txRef,
            amount,
            redirectUrl,
          }),
        }
      );
      const data = await response.json();
      // Redirect to Interswitch payment page
      const form = document.createElement("form");
      form.method = "POST";
      form.action = data.paymentUrl;
      form.target = "_blank";
      const fields = {
        merchant_id: data.merchantId,
        pay_item_id: data.payItemId,
        tx_ref: txRef,
        amount,
        currency: "566",
        redirect_url: redirectUrl,
        hash: data.hash,
      };
      Object.keys(fields).forEach(key => {
        const input = document.createElement("input");
        input.type = "hidden";
        input.name = key;
        input.value = fields[key];
        form.appendChild(input);
      });
      document.body.appendChild(form);
      form.submit();
    } catch (err) {
      console.error(err);
      alert("Payment initiation failed. Please try again.");
    } finally {
      setPaymentProcessing(false);
    }
  };

  if (loading) return <CircularProgress />;

  return (
    <Container maxWidth="sm" sx={{ mt: 4 }}>
      <Paper sx={{ p: 3 }}>
        <Typography variant="h4" gutterBottom>My Profile</Typography>
        <Typography><strong>Email:</strong> {currentUser.email}</Typography>
        <Typography><strong>User ID:</strong> {currentUser.uid}</Typography>
        {userRole === "student" && (
          <Typography><strong>Class:</strong> {userData?.className || "Not assigned"}</Typography>
        )}
        <Divider sx={{ my: 2 }} />
        {userRole === "teacher" && (
          <>
            <Typography variant="h6" gutterBottom>Subscription</Typography>
            {subscriptionActive ? (
              <Alert severity="success">Active – Enjoy full access.</Alert>
            ) : (
              <>
                <Alert severity="warning" sx={{ mb: 2 }}>
                  Your subscription has expired or is not active. Subscribe to continue using teacher features.
                </Alert>
                <Button
                  variant="contained"
                  onClick={initiatePayment}
                  disabled={paymentProcessing}
                >
                  {paymentProcessing ? "Processing..." : "Subscribe (₦5,000/month)"}
                </Button>
              </>
            )}
          </>
        )}
      </Paper>
    </Container>
  );
};

export default Profile;