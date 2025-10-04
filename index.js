// Check if Mapbox loaded
if (typeof mapboxgl === 'undefined') {
    console.error('Mapbox failed to load');
} else {
    mapboxgl.accessToken = 'pk.eyJ1IjoidmV5ZGEiLCJhIjoiY21menY0ZjQyMDZ0ZjJsb2p1NXFlaHBmdyJ9.66qOel0n7p4mgqC4GkrlbQ';
// Initialize the map
    const map = new mapboxgl.Map({
        container: 'map',
        style: 'mapbox://styles/veyda/cmfzvax3p008701qtet9qf4yk',
        center: [-73.9857, 40.7484],
        zoom: 13,
        scrollZoom: false
    });
// Add zoom and rotation controls to the map.
        map.addControl(new mapboxgl.NavigationControl());
        // Add geolocate control to the map.
        map.addControl(
            new mapboxgl.GeolocateControl({
                positionOptions: {
                    enableHighAccuracy: true
                },
                trackUserLocation: true
            })
        );

        // When the map loads, do something
    map.on('load', () => {
        const features = map.querySourceFeatures('composite', {
            sourceLayer: 'missedconnectionsnyc'
        });

        console.log('Features found:', features.length);

        const listings = document.getElementById('listings');
        


        // Looks for a click on missed connections layer on mapbox
        map.on('click', 'missedconnectionsnyc (1)', (e) => {
            // Gets coordinates (longitude, latitude) from mapbox for click
            const coordinates = e.features[0].geometry.coordinates.slice();
            // Gets properties from the clicked star
            const props = e.features[0].properties;
            
            // Creates pop up on screen when star is clicked
            new mapboxgl.Popup()
                .setLngLat(coordinates)
                .setHTML(`
                    <strong>${props.title || 'Missed Connection'}</strong>
                    <p>${props.description || ''}</p>
                `)
                .addTo(map);
            
        });


        // Cursor returns to normal when mouse leaves star on mapbox
        map.on('mouseleave', 'missedconnectionsnyc (1)', () => {
            map.getCanvas().style.cursor = '';
        });

       //functions for saving and loading from localStorage, opening/closing form, adding markers
        
        
        //function to get saved connections from localStorage
        function getMissedConnections() {
            const data = localStorage.getItem('userConnections');
            // If data exists, convert from text to JavaScript object
            // If no data, return empty array
            return data ? JSON.parse(data) : [];
        }

        // saves connections to localStorage
        function saveMissedConnections(connections) {
            localStorage.setItem('userConnections', JSON.stringify(connections));
        }

      //display popup form when user clicks on map
        // Stores the clicked coordinates in hidden input fields
        // Makes the form visible by changing display from 'none' to 'flex'
        function openForm(lat, lng) {
            // Store coordinates in hidden input fields
            document.getElementById('form-lat').value = lat;
            document.getElementById('form-lng').value = lng;
            // Make form visible by changing display from 'none' to 'flex'
            document.getElementById('submission-modal').style.display = 'flex';
        }

        // Hides the form and clears all fields
        function closeForm() {
            // Hide the form
            document.getElementById('submission-modal').style.display = 'none';
            // Clear all form fields using built-in reset() method
            document.getElementById('missed-connection-form').reset();
        }

        // You call this function when the page loads (for saved connections) + when user submits the form
        function addNewMarker(connection) {
            // Make a new div element to hold our star
            const el = document.createElement('div');
            
            // Fill it with SVG code that draws a pink star
            // SVG = Scalable Vector Graphics (code that draws shapes)
            el.innerHTML = `
                <svg width="30" height="30" viewBox="0 0 24 24">
                    <path fill="#ff69b4" d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                </svg>
            `;
            el.style.cursor = 'pointer'; // Hand cursor on hover
            
            // create mapbox marker
            const marker = new mapboxgl.Marker(el)
                .setLngLat([connection.lng, connection.lat])
                .addTo(map); // Adds marker to your map
            
            // create pop up when star is clicked
            const popup = new mapboxgl.Popup({ offset: 25 }) // offset moves popup above star
                .setHTML(`
                    <div style="color: #e60be2;">
                        <strong>${connection.title}</strong>
                        <p><strong>Date:</strong> ${connection.date}</p>
                        <p>${connection.description}</p>
                        <p><em>- ${connection.name}</em></p>
                    </div>
                `);
            
            // Attach popup to marker
            marker.setPopup(popup);

            // add to sidebar list
            const item = document.createElement('div');
            item.className = 'item'; // Uses your existing .item CSS
            item.innerHTML = `
                <strong>${connection.title}</strong>
                <p>${connection.description}</p>
            `;
            
            // When sidebar item is clicked, fly to the marker
            item.addEventListener('click', () => {
                map.flyTo({
                    center: [connection.lng, connection.lat],
                    zoom: 15
                });
                marker.togglePopup(); // Opens/closes popup
            });
            
            // Add to sidebar
            listings.appendChild(item);
        }

        //loads existing connections from localStorage
        getMissedConnections().forEach(connection => {
            addNewMarker(connection);
        });

        // listens for clicks on map to open form
        map.on('click', function(e) {
            // If the event's default action is not prevented, open the form
            if (!e.defaultPrevented) {
                // e.lngLat contains the clicked coordinates
                openForm(e.lngLat.lat, e.lngLat.lng);
            }
        });

        // listens for form submission
        // When user submits the form, do something
        document.getElementById('missed-connection-form').addEventListener('submit', function(e) {
            // Prevent page from reloading when form is submitted
            e.preventDefault();
            
            // get data from the form
                // Create a new connection object with data from the form
            const connection = {
                id: Date.now(), 
                lat: parseFloat(document.getElementById('form-lat').value), // Convert text to number
                lng: parseFloat(document.getElementById('form-lng').value), // Convert text to number
                title: document.getElementById('title').value,
                description: document.getElementById('description').value,
                date: document.getElementById('date').value,
                name: document.getElementById('name').value || 'Anonymous' // Use 'Anonymous' if empty
            };
            
            //save to localStorage
            const connections = getMissedConnections(); // Get existing list
            connections.push(connection); // Add new one to the list
            saveMissedConnections(connections); // Save updated list
            
            // add marker to map + sidebar
            // user sees new marker immediately
            addNewMarker(connection);
            
            // close the form + clear fields
            closeForm();
            alert('Your missed connection has been added!');
        });

        // listen for close button click
        document.querySelector('.close-button').addEventListener('click', closeForm);
        
        // listen for clicks outside the form to close it
        document.getElementById('submission-modal').addEventListener('click', function(e) {
            // e.target is the element that was clicked
            if (e.target.id === 'submission-modal') {
                closeForm();
            }
        });
    });
}