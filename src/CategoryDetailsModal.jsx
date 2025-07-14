// CategoryDetailsModal.jsx
import { useGetCategoryBreakdownQuery } from '../api/vendorsApi';

const CategoryDetailsModal = ({ onClose }) => {
	const { data: categoryData, isLoading } = useGetCategoryBreakdownQuery();

	if (isLoading) return <div>Loading categories...</div>;

	const { summary, categories } = categoryData.data;

	return (
		<div className="modal-overlay">
			<div className="category-modal">
				<div className="modal-header">
					<h2>Category Breakdown</h2>
					<button onClick={onClose} className="close-btn">
						×
					</button>
				</div>

				<div className="modal-content">
					<div className="category-section">
						<h3>Platform Categories ({summary.registeredGeneral})</h3>
						<div className="category-list">
							{categories.registered.map((category) => (
								<div key={category._id} className="category-item">
									<span className="category-name">{category.title}</span>
									<span className="product-count">
										{category.productCount} products
									</span>
								</div>
							))}
						</div>
					</div>

					<div className="category-section">
						<h3>Custom Categories ({summary.customCategories})</h3>
						<div className="category-list">
							{categories.custom.map((category) => (
								<div key={category._id} className="category-item">
									<span className="category-name">{category.title}</span>
									<span className="product-count">
										{category.productCount} products
									</span>
									<span className="category-type">Custom</span>
								</div>
							))}
						</div>
					</div>
				</div>
			</div>
		</div>
	);
};
export default CategoryDetailsModal;
