import Header from "@/components/Header";

/** Dark navigation band shared by pages that keep their own body layout. */
const DarkHeaderBand = () => (
  <div className="bg-[radial-gradient(900px_600px_at_85%_20%,#173a66_0%,#0b1b2e_65%)] text-white">
    <Header variant="dark" />
    <div className="h-6" />
  </div>
);

export default DarkHeaderBand;
