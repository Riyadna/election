import { useEffect, useState } from "react";
import "../Design/NumberOfDistrict.css";

const NumberOfDistricts = () => {
  const [districts, setDistricts] = useState("");
  const [country, setCountry] = useState("");
  const [countryId, setCountryId] = useState(null);

  // Fetch the last selected country from backend
  useEffect(() => {
    fetch("http://localhost:8080/User/country")
      .then((res) => res.json())
      .then((data) => {
        if (data.status === "success" && data.country_name && data.country_id) {
          setCountry(data.country_name);
          setCountryId(data.country_id);
        } else {
          alert("No country selected yet. Please select a country first.");
          window.location.href = "/selectCountry";
        }
      })
      .catch((err) => {
        console.error("Error fetching last selected country:", err);
        alert("Failed to fetch last selected country.");
      });
  }, []);

  const handleSave = async () => {
    if (!districts || parseInt(districts) <= 0 || !countryId) return;

    try {
      const response = await fetch("http://localhost:8080/User/districtCount", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          country_id: countryId,
          district_count: parseInt(districts),
        }),
      });

      const data = await response.json();
      console.log("Backend response:", data);

      if (data.status === "success" || data.message === "District count added") {
        window.location.href = "/districtName";
      } else {
        alert(data.message || "Something went wrong!");
      }
    } catch (error) {
      console.error("Error saving district count:", error);
      alert("Failed to save district count.");
    }
  };

  return (
    <div className="district-page">
      <div className="page-overlay"></div>

      {/* Header */}
      <div className="header-bar">
        <span className="header-dot"></span>
        <span>{country}</span>
      </div>

      {/* Card */}
      <div className="district-card">
        <h2 className="district-title">Number of Districts in the Country</h2>
        <label className="input-label">Number of Districts</label>
        <input
          type="number"
          value={districts}
          onChange={(e) => setDistricts(e.target.value)}
          className="district-input"
          placeholder="0"
          min="1"
        />
        <button
          className="next-btn"
          onClick={handleSave}
          disabled={!districts || parseInt(districts) <= 0 || !countryId}
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default NumberOfDistricts;
