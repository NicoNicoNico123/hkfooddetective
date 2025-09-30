<script>
	import { createEventDispatcher } from 'svelte';

	export let result = null;
	export let gameType = '';
	export let gameResult = '';

	const dispatch = createEventDispatcher();

	let cardElement;
	let isGenerating = false;

	// Game type emojis and titles
	const gameInfo = {
		wheel: { emoji: '🎡', title: 'Wheel of Fortune' },
		dice: { emoji: '🎲', title: 'Dice Roll' },
		coin: { emoji: '🪙', title: 'Coin Flip' },
		cards: { emoji: '🃏', title: 'Card Draw' }
	};

	async function generateCard() {
		if (!cardElement) return;

		isGenerating = true;
		
		try {
			// First try: Simple html2canvas approach
			const { default: html2canvas } = await import('html2canvas');
			
			// Make sure the element is visible and properly styled
			const originalStyle = cardElement.style.cssText;
			cardElement.style.position = 'static';
			cardElement.style.transform = 'none';
			cardElement.style.visibility = 'visible';
			cardElement.style.opacity = '1';
			
			// Wait for styles to apply
			await new Promise(resolve => setTimeout(resolve, 100));
			
			const canvas = await html2canvas(cardElement, {
				backgroundColor: '#1a1a2e',
				scale: 2,
				useCORS: false,
				allowTaint: true,
				logging: false,
				width: 400,
				height: 600
			});

			// Restore original styles
			cardElement.style.cssText = originalStyle;

			return canvas;
		} catch (error) {
			console.error('html2canvas failed:', error);
			
			// Try creating a manual canvas
			try {
				return await createManualCard();
			} catch (manualError) {
				console.error('Manual card creation failed:', manualError);
				return null;
			}
		} finally {
			isGenerating = false;
		}
	}

	async function createManualCard() {
		try {
			const canvas = document.createElement('canvas');
			canvas.width = 800; // 2x scale
			canvas.height = 1200;
			const ctx = canvas.getContext('2d');

			if (!ctx) {
				throw new Error('Could not get canvas context');
			}

			// Background gradient
			const gradient = ctx.createLinearGradient(0, 0, 800, 1200);
			gradient.addColorStop(0, '#1a1a2e');
			gradient.addColorStop(0.5, '#16213e');
			gradient.addColorStop(1, '#0f3460');
			ctx.fillStyle = gradient;
			ctx.fillRect(0, 0, 800, 1200);

			// Border
			ctx.strokeStyle = '#ffd93d';
			ctx.lineWidth = 6;
			ctx.strokeRect(3, 3, 794, 1194);

			// Text styling
			ctx.fillStyle = 'white';
			ctx.textAlign = 'center';
			ctx.textBaseline = 'middle';

			// Title
			ctx.font = 'bold 32px Arial, sans-serif';
			ctx.fillStyle = '#ffd93d';
			ctx.fillText('HK Food Detective', 400, 80);

			// Subtitle
			ctx.font = '24px Arial, sans-serif';
			ctx.fillStyle = '#ffd93d';
			ctx.fillText('陣間食乜嘢', 400, 120);

			// Game info
			const gameEmoji = gameInfo[gameType]?.emoji || '🎮';
			const gameTitle = gameInfo[gameType]?.title || 'Game';
			ctx.font = 'bold 24px Arial, sans-serif';
			ctx.fillStyle = '#4ecdc4';
			ctx.fillText(`${gameEmoji} ${gameTitle}`, 400, 180);

			// Game result
			if (gameResult) {
				ctx.font = 'bold 28px Arial, sans-serif';
				ctx.fillStyle = '#4ecdc4';
				ctx.fillText(gameResult, 400, 220);
			}

			// Restaurant name
			ctx.font = 'bold 36px Arial, sans-serif';
			ctx.fillStyle = '#ff6b6b';
			const restaurantName = result?.name || 'Unknown Restaurant';
			
			// Handle long restaurant names by wrapping text
			const maxWidth = 700;
			const words = restaurantName.split(' ');
			let line = '';
			let y = 300;
			
			for (let n = 0; n < words.length; n++) {
				const testLine = line + words[n] + ' ';
				const metrics = ctx.measureText(testLine);
				const testWidth = metrics.width;
				
				if (testWidth > maxWidth && n > 0) {
					ctx.fillText(line, 400, y);
					line = words[n] + ' ';
					y += 40;
				} else {
					line = testLine;
				}
			}
			ctx.fillText(line, 400, y);

			// Restaurant address
			if (result?.address) {
				ctx.font = '20px Arial, sans-serif';
				ctx.fillStyle = '#cccccc';
				const addressY = y + 60;
				
				// Handle long addresses
				const addressWords = result.address.split(' ');
				let addressLine = '';
				let addressCurrentY = addressY;
				
				for (let n = 0; n < addressWords.length; n++) {
					const testLine = addressLine + addressWords[n] + ' ';
					const metrics = ctx.measureText(testLine);
					const testWidth = metrics.width;
					
					if (testWidth > 600 && n > 0) {
						ctx.fillText(addressLine, 400, addressCurrentY);
						addressLine = addressWords[n] + ' ';
						addressCurrentY += 25;
					} else {
						addressLine = testLine;
					}
				}
				ctx.fillText(addressLine, 400, addressCurrentY);
				y = addressCurrentY + 40;
			} else {
				y += 60;
			}

			// Rating and price
			if (result?.rating || result?.price) {
				ctx.font = 'bold 24px Arial, sans-serif';
				ctx.fillStyle = '#ff6b6b';
				const details = [];
				if (result.rating) details.push(`⭐ ${result.rating}`);
				if (result.price) details.push(`💰 ${result.price}`);
				ctx.fillText(details.join('  '), 400, y + 40);
			}

			// Footer
			ctx.font = 'italic 18px Arial, sans-serif';
			ctx.fillStyle = '#ffd93d';
			ctx.fillText('Let fate decide your next meal!', 400, 1100);
			
			ctx.font = '16px Arial, sans-serif';
			ctx.fillStyle = '#cccccc';
			ctx.fillText('hkfooddetective.app', 400, 1140);

			console.log('Manual card created successfully');
			return canvas;
		} catch (error) {
			console.error('Manual card creation failed:', error);
			throw error;
		}
	}



	async function downloadCard() {
		isGenerating = true;
		
		try {
			// Skip html2canvas entirely and go straight to manual canvas creation
			console.log('Creating manual card for download...');
			const canvas = await createManualCard();
			
			if (canvas && canvas.width > 0 && canvas.height > 0) {
				console.log('Canvas created successfully:', canvas.width, 'x', canvas.height);
				
				// Convert canvas to blob using Promise wrapper
				const blob = await new Promise((resolve, reject) => {
					canvas.toBlob((blob) => {
						if (blob) {
							resolve(blob);
						} else {
							reject(new Error('Failed to create blob'));
						}
					}, 'image/png', 0.95);
				});
				
				if (blob && blob.size > 0) {
					console.log('Blob created successfully:', blob.size, 'bytes');
					
					// Create download link for image
					const url = URL.createObjectURL(blob);
					const link = document.createElement('a');
					link.download = `hk-food-detective-${gameType}-${Date.now()}.png`;
					link.href = url;
					link.style.display = 'none';
					
					// Trigger download
					document.body.appendChild(link);
					link.click();
					document.body.removeChild(link);
					
					// Clean up the URL object
					setTimeout(() => URL.revokeObjectURL(url), 1000);

					// Show success message
					alert('Card downloaded successfully! Check your Downloads folder.');
					return;
				} else {
					throw new Error('Blob creation failed or empty blob');
				}
			} else {
				throw new Error('Canvas creation failed or invalid dimensions');
			}
		} catch (error) {
			console.error('Error downloading card:', error);
			alert('Failed to download card. Please try the "Share Text" option instead.');
		} finally {
			isGenerating = false;
		}
	}

	function shareAsText() {
		const gameEmoji = gameInfo[gameType]?.emoji || '🎮';
		const gameTitle = gameInfo[gameType]?.title || 'Game';
		
		const shareText = `🍽️ HK Food Detective Result! 🍽️

${gameEmoji} ${gameTitle}: ${gameResult}

🎉 My choice: ${result?.name || 'Unknown Restaurant'}
${result?.address ? `📍 ${result.address}` : ''}
${result?.rating ? `⭐ ${result.rating}` : ''}
${result?.price ? `💰 ${result.price}` : ''}

Let fate decide your next meal!
Try HK Food Detective: hkfooddetective.app`;

		// Try to use Web Share API if available
		if (navigator.share) {
			navigator.share({
				title: 'HK Food Detective Result',
				text: shareText,
			}).catch(err => {
				console.log('Share failed:', err);
				copyToClipboard(shareText);
			});
		} else {
			copyToClipboard(shareText);
		}
	}

	function copyToClipboard(text) {
		if (navigator.clipboard) {
			navigator.clipboard.writeText(text).then(() => {
				alert('Result copied to clipboard! You can now paste and share it.');
			}).catch(() => {
				fallbackCopyToClipboard(text);
			});
		} else {
			fallbackCopyToClipboard(text);
		}
	}

	function fallbackCopyToClipboard(text) {
		const textArea = document.createElement('textarea');
		textArea.value = text;
		textArea.style.position = 'fixed';
		textArea.style.left = '-999999px';
		textArea.style.top = '-999999px';
		document.body.appendChild(textArea);
		textArea.focus();
		textArea.select();
		
		try {
			document.execCommand('copy');
			alert('Result copied to clipboard! You can now paste and share it.');
		} catch (err) {
			console.error('Fallback copy failed:', err);
			alert('Unable to copy. Please manually copy the result text.');
		}
		
		document.body.removeChild(textArea);
	}

	function closeCard() {
		dispatch('close');
	}
</script>

<!-- Card Preview -->
<div class="card-preview" bind:this={cardElement}>
	<div class="card-header">
		<div class="app-logo">
			<span class="logo-text">HK Food Detective</span>
			<span class="logo-subtitle">陣間食乜嘢</span>
		</div>
		<div class="game-badge">
			<span class="game-emoji">{gameInfo[gameType]?.emoji || '🎮'}</span>
			<span class="game-name">{gameInfo[gameType]?.title || 'Game'}</span>
		</div>
	</div>

	<div class="card-content">
		{#if result?.image}
			<div class="result-image">
				<img 
					src={result.image} 
					alt={result.name} 
					crossorigin="anonymous"
					on:error={(e) => {
						console.log('Image failed to load:', e);
						e.target.style.display = 'none';
					}}
				/>
			</div>
		{/if}

		<div class="result-info">
			<div class="result-label">🎉 Your Choice:</div>
			<div class="restaurant-name">{result?.name || 'Unknown Restaurant'}</div>
			
			{#if gameResult}
				<div class="game-result">{gameResult}</div>
			{/if}

			{#if result?.address}
				<div class="restaurant-address">📍 {result.address}</div>
			{/if}

			<div class="restaurant-details">
				{#if result?.rating}
					<div class="detail-item">
						<span class="detail-icon">⭐</span>
						<span class="detail-text">{result.rating}</span>
					</div>
				{/if}
				{#if result?.price}
					<div class="detail-item">
						<span class="detail-icon">💰</span>
						<span class="detail-text">{result.price}</span>
					</div>
				{/if}
			</div>
		</div>
	</div>

	<div class="card-footer">
		<div class="footer-text">Let fate decide your next meal!</div>
		<div class="footer-url">hkfooddetective.app</div>
	</div>
</div>

<!-- Action Buttons -->
<div class="share-actions">
	<button class="action-btn share-btn" on:click={downloadCard} disabled={isGenerating}>
		{#if isGenerating}
			⏳ Generating...
		{:else}
			💾 Download Image
		{/if}
	</button>
	
	<button class="action-btn text-btn" on:click={shareAsText}>
		📝 Share Text
	</button>
	
	<button class="action-btn close-btn" on:click={closeCard}>
		❌ Close
	</button>
</div>

<style>
	.card-preview {
		width: 400px;
		height: 600px;
		background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
		border-radius: 20px;
		padding: 25px;
		color: white;
		font-family: 'Arial', sans-serif;
		position: relative;
		overflow: hidden;
		box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
		border: 3px solid #ffd93d;
		box-sizing: border-box;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
	}

	.card-header {
		text-align: center;
		flex-shrink: 0;
	}

	.app-logo {
		margin-bottom: 12px;
	}

	.logo-text {
		display: block;
		font-size: 1.3rem;
		font-weight: bold;
		background: linear-gradient(45deg, #ffd93d, #ff6b6b);
		-webkit-background-clip: text;
		-webkit-text-fill-color: transparent;
		background-clip: text;
		margin-bottom: 3px;
		line-height: 1.2;
	}

	.logo-subtitle {
		display: block;
		font-size: 0.9rem;
		color: #ffd93d;
		opacity: 0.8;
		line-height: 1.2;
	}

	.game-badge {
		background: rgba(255, 217, 61, 0.1);
		border: 2px solid rgba(255, 217, 61, 0.3);
		border-radius: 12px;
		padding: 6px 12px;
		display: inline-flex;
		align-items: center;
		gap: 6px;
		margin-top: 8px;
	}

	.game-emoji {
		font-size: 1rem;
	}

	.game-name {
		font-size: 0.8rem;
		font-weight: bold;
		color: #ffd93d;
	}

	.card-content {
		text-align: center;
		flex: 1;
		display: flex;
		flex-direction: column;
		justify-content: center;
		min-height: 0;
	}

	.result-image {
		width: 100%;
		height: 160px;
		border-radius: 12px;
		overflow: hidden;
		margin-bottom: 15px;
		border: 2px solid rgba(255, 217, 61, 0.3);
		flex-shrink: 0;
	}

	.result-image img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.result-info {
		text-align: center;
		flex: 1;
		display: flex;
		flex-direction: column;
		justify-content: center;
	}

	.result-label {
		font-size: 0.95rem;
		color: #ffd93d;
		margin-bottom: 8px;
		font-weight: bold;
		line-height: 1.2;
	}

	.restaurant-name {
		font-size: 1.2rem;
		font-weight: bold;
		color: #ff6b6b;
		margin-bottom: 8px;
		line-height: 1.2;
		word-wrap: break-word;
		overflow-wrap: break-word;
	}

	.game-result {
		font-size: 0.9rem;
		color: #4ecdc4;
		margin-bottom: 8px;
		font-weight: bold;
		line-height: 1.2;
	}

	.restaurant-address {
		font-size: 0.8rem;
		color: #ccc;
		margin-bottom: 12px;
		opacity: 0.9;
		line-height: 1.2;
		word-wrap: break-word;
		overflow-wrap: break-word;
	}

	.restaurant-details {
		display: flex;
		justify-content: center;
		gap: 12px;
		margin-bottom: 10px;
		flex-wrap: wrap;
	}

	.detail-item {
		display: flex;
		align-items: center;
		gap: 4px;
		background: rgba(255, 107, 107, 0.1);
		padding: 4px 8px;
		border-radius: 10px;
		border: 1px solid rgba(255, 107, 107, 0.3);
		flex-shrink: 0;
	}

	.detail-icon {
		font-size: 0.8rem;
	}

	.detail-text {
		font-size: 0.8rem;
		font-weight: bold;
		color: #ff6b6b;
		white-space: nowrap;
	}

	.card-footer {
		text-align: center;
		border-top: 1px solid rgba(255, 255, 255, 0.2);
		padding-top: 12px;
		flex-shrink: 0;
	}

	.footer-text {
		font-size: 0.8rem;
		color: #ffd93d;
		margin-bottom: 4px;
		font-style: italic;
		line-height: 1.2;
	}

	.footer-url {
		font-size: 0.7rem;
		color: #ccc;
		opacity: 0.7;
		line-height: 1.2;
	}

	.share-actions {
		display: flex;
		gap: 15px;
		margin-top: 20px;
		justify-content: center;
		flex-wrap: wrap;
	}

	.action-btn {
		padding: 12px 20px;
		border-radius: 15px;
		border: none;
		font-weight: bold;
		cursor: pointer;
		transition: all 0.3s ease;
		font-size: 0.9rem;
	}

	.share-btn {
		background: linear-gradient(45deg, #ff6b6b, #ffd93d);
		color: #1a1a2e;
		font-size: 1.1rem;
		padding: 15px 25px;
	}

	.share-btn:hover:not(:disabled) {
		transform: translateY(-2px);
		box-shadow: 0 6px 20px rgba(255, 107, 107, 0.4);
	}

	.text-btn {
		background: linear-gradient(45deg, #4ecdc4, #96ceb4);
		color: #1a1a2e;
	}

	.text-btn:hover {
		transform: translateY(-2px);
		box-shadow: 0 6px 20px rgba(78, 205, 196, 0.4);
	}

	.close-btn {
		background: rgba(255, 255, 255, 0.1);
		border: 2px solid rgba(255, 255, 255, 0.3);
		color: white;
	}

	.close-btn:hover {
		background: rgba(255, 255, 255, 0.2);
		border-color: rgba(255, 255, 255, 0.5);
	}

	.action-btn:disabled {
		opacity: 0.6;
		cursor: not-allowed;
		transform: none;
	}

	/* Ensure consistent rendering for screenshots */
	.card-preview * {
		box-sizing: border-box;
	}

	.card-preview img {
		max-width: 100%;
		height: auto;
	}
</style>