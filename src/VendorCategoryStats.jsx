// VendorCategoryStats.jsx
import React from 'react';

const VendorCategoryStats = ({ categoryStats, onViewDetails }) => {
	return (
		<div className="category-stats-section">
			<div className="stats-header">
				<h3>Categories</h3>
				<button onClick={onViewDetails} className="view-details-btn">
					View Details
				</button>
			</div>

			<div className="stats-grid">
				<div className="stat-card general-categories">
					<div className="stat-number">
						{categoryStats.generalCategoriesCount}
					</div>
					<div className="stat-label">Platform Categories</div>
					<div className="stat-description">
						Registered in general categories
					</div>
				</div>

				<div className="stat-card custom-categories">
					<div className="stat-number">
						{categoryStats.customCategoriesCount}
					</div>
					<div className="stat-label">Custom Categories</div>
					<div className="stat-description">Your personalized categories</div>
				</div>

				<div className="stat-card total-categories">
					<div className="stat-number">{categoryStats.totalCategories}</div>
					<div className="stat-label">Total Categories</div>
					<div className="stat-description">All available categories</div>
				</div>
			</div>
		</div>
	);
};

export default VendorCategoryStats;
