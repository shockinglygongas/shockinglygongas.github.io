orders = {}
prevSetName = null
$('#p2 legend').on('click', function() {
	setName = $('.opposing .select2-chosen').text()
	orders[setName] = {}

	if (prevSetName) {
		orders[setName].prev = prevSetName
		orders[prevSetName].next = setName
	}
	prevSetName = setName
	console.log(orders)
})