import '../Design/StartPage.css';
import { useNavigate } from 'react-router-dom';

const StartPage = () => {
  const navigate = useNavigate();

  const handleNext = () => {
    navigate("/selectCountry");
  };

  return (
    <div className="start-page">
      <div className="page-overlay"></div>
      <div className="page-content">
        <p className="page-description">
          The election results analysis webpage provides a clear and interactive
          platform to explore voting outcomes across districts and parties. It
          highlights total votes, percentage shares, and allocated seats with
          visual charts and summaries. Users can compare party performance,
          identify winning trends, and understand voter distribution in detail.
        </p>
        <button onClick={handleNext} className="start-btn">
          Start
        </button>
      </div>
    </div>
  );
};

export default StartPage;
