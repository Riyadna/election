import { useState, useEffect } from "react";
import "../Design/DistrictDetails.css";

const DistrictName = () => {
  const [districtCount, setDistrictCount] = useState<number>(0);
  const [districts, setDistricts] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [inputValue, setInputValue] = useState<string>("");
  const [country, setCountry] = useState<string>("");
  const [countryId, setCountryId] = useState<number | null>(null);

  // Fetch selected country + district count from backend
  useEffect(() => {
    const fetchData = async () => {
      try {
        const countryRes = await fetch("http://localhost:8080/User/country");
        const countryData = await countryRes.json();

        if (countryData && countryData.country_id) {
          setCountry(countryData.country_name);
          setCountryId(countryData.country_id);
        } else {
          alert("⚠️ No country found. Please select country first.");
          window.location.href = "/selectCountry";
          return;
        }

        const districtRes = await fetch(
          `http://localhost:8080/User/districtCount?countryId=${countryData.country_id}`
        );
        const districtData = await districtRes.json();

        if (
          districtData &&
          districtData.status === "success" &&
          districtData.district_count > 0
        ) {
          setDistrictCount(districtData.district_count);
          setDistricts(new Array(districtData.district_count).fill(""));
        } else {
          alert("⚠️ Please enter district count first.");
          window.location.href = "/numberOfDistrict";
        }
      } catch (err) {
        console.error("Error fetching data:", err);
        alert("⚠️ Failed to fetch country or district count.");
      }
    };

    fetchData();
  }, []);

  const handleNext = async () => {
    if (!inputValue.trim()) return;

    const updated = [...districts];
    updated[currentIndex] = inputValue.trim();
    setDistricts(updated);

    if (currentIndex < districtCount - 1) {
      setCurrentIndex(currentIndex + 1);
      setInputValue("");
    } else {
      // Final submit
      try {
        if (!countryId) {
          alert("⚠️ Country ID not found.");
          return;
        }

        const response = await fetch("http://localhost:8080/User/districtName", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            country_id: countryId,
            districts: updated,
          }),
        });

        const data = await response.json();
        if (data.status === "success") {
          
          window.location.href = "/seatCount";
        } else {
          alert("⚠️ Failed to save districts: " + (data.message || "Unknown error"));
        }
      } catch (error) {
        console.error("Error saving districts:", error);
        alert("⚠️ Failed to save districts.");
      }
    }
  };

  return (
    <div className="district-page">
      <div className="overlay"></div>

      <div className="header">
        <span className="dot"></span>
        <span className="country-name">{country}</span>
      </div>

      <div className="card">
        <h2 className="title">
          {currentIndex < districtCount
            ? `Enter District ${currentIndex + 1} Name`
            : "All Districts Entered ✅"}
        </h2>

        {/* Input field only shows if still entering districts */}
        {currentIndex < districtCount && (
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            className="district-input"
            placeholder={`District ${currentIndex + 1}`}
          />
        )}

        {/* Next / Submit button */}
        {currentIndex < districtCount && (
          <button
            className="next-btn"
            onClick={handleNext}
            disabled={!inputValue.trim()}
          >
            {currentIndex + 1 === districtCount ? "Submit" : "Next"}
          </button>
        )}

        {/* Progress counter */}
        <div className="count">
          {currentIndex < districtCount
            ? `${currentIndex + 1} / ${districtCount}`
            : "✅ Done"}
        </div>
      </div>
    </div>
  );
};

export default DistrictName;
