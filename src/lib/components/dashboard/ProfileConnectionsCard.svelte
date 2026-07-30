<script lang="ts">
	let kickMsg = $state('');
	let supabaseMsg = $state('');

	function disconnectKick(): void {
		kickMsg = 'Mock — no-op';
		window.setTimeout(() => {
			kickMsg = '';
		}, 2000);
	}

	function disconnectSupabase(): void {
		supabaseMsg = 'Mock — no-op';
		window.setTimeout(() => {
			supabaseMsg = '';
		}, 2000);
	}
</script>

<section class="dash-card">
	<h2>Connections</h2>
	<div class="setting-row">
		<div>
			<strong>KICK</strong>
			<p class="dash-muted">Connected · OAuth active</p>
			{#if kickMsg}
				<p class="dash-muted">{kickMsg}</p>
			{/if}
		</div>
		<button type="button" class="ghost-btn" onclick={disconnectKick}>Disconnect</button>
	</div>
	<div class="setting-row">
		<div>
			<strong>Supabase Auth</strong>
			<p class="dash-muted">Connected · Session valid</p>
			{#if supabaseMsg}
				<p class="dash-muted">{supabaseMsg}</p>
			{/if}
		</div>
		<button type="button" class="ghost-btn" onclick={disconnectSupabase}>Disconnect</button>
	</div>
</section>
