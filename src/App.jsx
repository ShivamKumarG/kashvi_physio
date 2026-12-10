import React from "react";
import ClinicDashboard from "./ClinicDashboard.jsx";
import Approach from "./components/Approach.jsx";
import BookingForm from "./components/BookingForm.jsx";
import Footer from "./components/Footer.jsx";
import Header from "./components/Header.jsx";
import Hero from "./components/Hero.jsx";
import Services from "./components/Services.jsx";
import Visit from "./components/Visit.jsx";

export default function App() {
  if (window.location.pathname.startsWith("/dashboard")) {
    return <ClinicDashboard />;
  }

  return (
    <>
      <Header />
      <main>
        <Hero />
        <Services />
        <Approach />
        <Visit />
        <BookingForm />
      </main>
      <Footer />
    </>
  );
}
