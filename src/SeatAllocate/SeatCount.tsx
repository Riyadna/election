import { useEffect, useState } from "react";

const SeatCount = () => {
  const [country, setCountry] = useState("");
  const [districts, setDistricts] = useState([]);
  const [seatCounts, setSeatCounts] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [inputValue, setInputValue] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const countryRes = await fetch("http://localhost:8080/User/country");
        const countryData = await countryRes.json();

        if (!countryData.country_id) {
          alert("⚠️ Please select a country first.");
          window.location.href = "/selectCountry";
          return;
        }

        setCountry(countryData.country_name)

        const districtRes = await fetch(
          `http://localhost:8080/User/districtName?countryId=${countryData.country_id}`
        );
        const districtData = await districtRes.json();

        if (districtData.status === "success") {
          setDistricts(districtData.districts);
          setSeatCounts(new Array(districtData.districts.length).fill(""));
        } else {
          alert("⚠️ Please add districts first.");
          window.location.href = "/districtName";
        }
      } catch (err) {
        console.error("Error fetching data:", err);
      }
    };

    fetchData();
  }, []);

  const handleNext = async () => {
    if (!inputValue.trim()) return;

    const updated = [...seatCounts];
    updated[currentIndex] = inputValue.trim();
    setSeatCounts(updated);

    if (currentIndex < districts.length - 1) {
      // go to next district
      setCurrentIndex(currentIndex + 1);
      setInputValue("");
    } else {
      // ✅ All districts entered → Save to backend
      try {
        for (let i = 0; i < districts.length; i++) {
          const response = await fetch("http://localhost:8080/User/seatCount", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              district_id: districts[i].district_id,
              seat_count: parseInt(updated[i], 10),
            }),
          });

          const data = await response.json();
          if (data.status !== "success") {
            alert("⚠️ Failed to save seat count for " + districts[i].district_name);
            return;
          }
        }
         
        window.location.href = "/partyCount";
      } catch (error) {
        console.error("Error saving seat counts:", error);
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
        {districts.length > 0 ? (
          <>
            <h2 className="title">
              Seat Count for {districts[currentIndex].district_name}
            </h2>

            {currentIndex < districts.length && (
              <input
                type="number"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                className="district-input"
                placeholder="0"
              />
            )}
            {currentIndex < districts.length && (
              <button
                className="next-btn"
                onClick={handleNext}
                disabled={!inputValue.trim()}
              >
                {currentIndex + 1 === districts.length ? "Submit" : "Next"}
              </button>
            )}
            <div className="count">
              {currentIndex + 1}/{districts.length}
            </div>
          </>
        ) : (
          <h2 className="title">Loading districts...</h2>
        )}
      </div>
    </div>
  );
};

export default SeatCount;
