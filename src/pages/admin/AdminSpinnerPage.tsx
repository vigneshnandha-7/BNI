import SpinnerRevealSection from "@/components/SpinnerRevealSection";

/**
 * Admin Spinner Page — embeds the full reveal ceremony spinner
 * inside the admin layout (no Navbar/Footer needed, AdminLayout provides chrome).
 */
const AdminSpinnerPage = () => {
  return (
    <div className="-mx-8 -my-8">
      <SpinnerRevealSection />
    </div>
  );
};

export default AdminSpinnerPage;
