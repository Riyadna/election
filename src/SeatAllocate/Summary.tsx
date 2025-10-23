import React, { useEffect, useState } from 'react';
import '../Design/summary.css';

interface FinalSeat {
  district_id: number;
  district_name: string;
  party_name: string;
  seats: number;
}

const Summary = () => {
  const [country, setCountry] = useState("");
  const [countryId, setCountryId] = useState<number | null>(null);
  const [finalSeats, setFinalSeats] = useState<FinalSeat[]>([]);
  const [loading, setLoading] = useState(true);

  // ✅ Fetch country
  useEffect(() => {
    fetch("http://localhost:8080/User/country")
      .then(res => res.json())
      .then(data => {
        const c = data.country || data;
        setCountry(c.country_name);
        setCountryId(c.country_id);
      })
      .catch(err => console.error(err));
  }, []);

  // ✅ Fetch final seats
  useEffect(() => {
    if (!countryId) return;
    setLoading(true);

    fetch(`http://localhost:8080/User/finalSeat?countryId=${countryId}`)
      .then(res => res.json())
      .then(data => {
        if (data.status === "success") {
          setFinalSeats((data.data || []).map((p: any) => ({
            district_id: p.district_id,
            district_name: p.district_name,
            party_name: p.party_name,
            seats: Number(p.seats)
          })));
        }
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, [countryId]);

  // ✅ Extract unique parties
  const parties = Array.from(new Set(finalSeats.map(p => p.party_name)));

  // ✅ Group by district
  const districts: { [key: string]: { [party: string]: number } } = {};
  finalSeats.forEach(p => {
    if (!districts[p.district_name]) {
      districts[p.district_name] = {};
    }
    districts[p.district_name][p.party_name] = p.seats;
  });

  const handleNext = () => {
    window.location.href = '/finalSeat';
  };

  return (
    <div className="district-page">
      <div className="overlay"></div>
      <div className="header">
        <span className="dot"></span>
        <span className="country-name">{country}</span>
      </div>

      <div className="card-final">
        <h2 className="title">Final Seat Allocation (All Districts)</h2>

        {loading ? (
          <p>Loading...</p>
        ) : Object.keys(districts).length > 0 ? (
          <div className="table-scroll">
            <table className="final-seat-table">
              <thead>
                <tr>
                  <th>District</th>
                  {parties.map((party, idx) => (
                    <th key={idx}>{party}</th>
                  ))}
                  <th>District</th> {/* ✅ New column header */}
                </tr>
              </thead>
              <tbody>
                {Object.keys(districts).map((district, idx) => (
                  <tr key={idx}>
                    <td>{district}</td>
                    {parties.map((party, i) => (
                      <td key={i}>{districts[district][party] ?? 0}</td>
                    ))}
                    <td>{district}</td> {/* ✅ District name in the last column */}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>


        ) : (
          <p>No seat allocation found for this country.</p>
        )}

        <div className="count">
          <button className="next-btn" onClick={handleNext}>Back</button>
        </div>
      </div>
    </div>
  );
};

export default Summary;
