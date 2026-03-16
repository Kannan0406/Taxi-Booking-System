package com.taxibooking.algorithm;

import com.taxibooking.model.Taxi;

import java.util.*;

public class TaxiGraph {

    private Map<String, List<Edge>> adjacencyList;
    private Map<String, double[]> nodePositions; // nodeId -> [lat, lng]

    public static class Edge {
        String target;
        double weight;

        public Edge(String target, double weight) {
            this.target = target;
            this.weight = weight;
        }
    }

    public static class DijkstraResult {
        public Map<String, Double> distances;
        public Map<String, String> previousNodes;

        public DijkstraResult(Map<String, Double> distances, Map<String, String> previousNodes) {
            this.distances = distances;
            this.previousNodes = previousNodes;
        }
    }

    public TaxiGraph() {
        this.adjacencyList = new HashMap<>();
        this.nodePositions = new HashMap<>();
    }

    public void addNode(String nodeId, double lat, double lng) {
        adjacencyList.putIfAbsent(nodeId, new ArrayList<>());
        nodePositions.put(nodeId, new double[]{lat, lng});
    }

    public void addEdge(String source, String target, double weight) {
        adjacencyList.putIfAbsent(source, new ArrayList<>());
        adjacencyList.putIfAbsent(target, new ArrayList<>());
        adjacencyList.get(source).add(new Edge(target, weight));
        adjacencyList.get(target).add(new Edge(source, weight));
    }

    /**
     * Build a graph with user location, taxi locations, and intermediate waypoints.
     * Waypoints simulate a road network. Edges are weighted by distance * price factor.
     */
    public static TaxiGraph buildGraph(double userLat, double userLng, List<Taxi> taxis) {
        TaxiGraph graph = new TaxiGraph();
        String userNode = "USER";
        graph.addNode(userNode, userLat, userLng);

        // Add taxi nodes
        for (Taxi taxi : taxis) {
            String taxiNode = "TAXI_" + taxi.getId();
            graph.addNode(taxiNode, taxi.getLatitude(), taxi.getLongitude());
        }

        // Generate intermediate waypoints to simulate road network
        // Create a grid of waypoints around the user
        Random random = new Random(42); // fixed seed for consistency
        int numWaypoints = 15;
        List<String> waypointIds = new ArrayList<>();

        for (int i = 0; i < numWaypoints; i++) {
            String wpId = "WP_" + i;
            double wpLat = userLat + (random.nextDouble() - 0.5) * 0.08;
            double wpLng = userLng + (random.nextDouble() - 0.5) * 0.08;
            graph.addNode(wpId, wpLat, wpLng);
            waypointIds.add(wpId);
        }

        // Connect user to nearby waypoints
        for (String wpId : waypointIds) {
            double dist = haversineDistance(userLat, userLng,
                graph.nodePositions.get(wpId)[0], graph.nodePositions.get(wpId)[1]);
            if (dist < 5.0) { // connect if within 5km
                graph.addEdge(userNode, wpId, dist);
            }
        }

        // Connect waypoints to each other (simulate road network)
        for (int i = 0; i < waypointIds.size(); i++) {
            for (int j = i + 1; j < waypointIds.size(); j++) {
                double[] pos1 = graph.nodePositions.get(waypointIds.get(i));
                double[] pos2 = graph.nodePositions.get(waypointIds.get(j));
                double dist = haversineDistance(pos1[0], pos1[1], pos2[0], pos2[1]);
                if (dist < 3.0) { // connect nearby waypoints
                    graph.addEdge(waypointIds.get(i), waypointIds.get(j), dist);
                }
            }
        }

        // Connect taxis to nearby waypoints
        for (Taxi taxi : taxis) {
            String taxiNode = "TAXI_" + taxi.getId();
            for (String wpId : waypointIds) {
                double[] wpPos = graph.nodePositions.get(wpId);
                double dist = haversineDistance(taxi.getLatitude(), taxi.getLongitude(), wpPos[0], wpPos[1]);
                if (dist < 4.0) {
                    // Weight includes price factor: distance * pricePerKm
                    double weight = dist * taxi.getPricePerKm();
                    graph.addEdge(taxiNode, wpId, weight);
                }
            }
            // Also add direct edge from user to taxi (direct route)
            double directDist = haversineDistance(userLat, userLng, taxi.getLatitude(), taxi.getLongitude());
            graph.addEdge(userNode, taxiNode, directDist * taxi.getPricePerKm());
        }

        return graph;
    }

    /**
     * Dijkstra's algorithm to find shortest weighted path from source to all nodes.
     */
    public DijkstraResult dijkstra(String source) {
        Map<String, Double> distances = new HashMap<>();
        Map<String, String> previousNodes = new HashMap<>();
        PriorityQueue<double[]> pq = new PriorityQueue<>((a, b) -> Double.compare(a[0], b[0]));
        Map<String, Integer> nodeIndex = new HashMap<>();
        List<String> nodeList = new ArrayList<>(adjacencyList.keySet());

        for (int i = 0; i < nodeList.size(); i++) {
            nodeIndex.put(nodeList.get(i), i);
            distances.put(nodeList.get(i), Double.MAX_VALUE);
        }

        distances.put(source, 0.0);
        pq.offer(new double[]{0.0, nodeIndex.getOrDefault(source, 0)});
        Set<String> visited = new HashSet<>();

        while (!pq.isEmpty()) {
            double[] current = pq.poll();
            int currentIdx = (int) current[1];
            if (currentIdx >= nodeList.size()) continue;
            String currentNode = nodeList.get(currentIdx);

            if (visited.contains(currentNode)) continue;
            visited.add(currentNode);

            List<Edge> neighbors = adjacencyList.getOrDefault(currentNode, Collections.emptyList());
            for (Edge edge : neighbors) {
                if (visited.contains(edge.target)) continue;
                double newDist = distances.get(currentNode) + edge.weight;
                if (newDist < distances.getOrDefault(edge.target, Double.MAX_VALUE)) {
                    distances.put(edge.target, newDist);
                    previousNodes.put(edge.target, currentNode);
                    pq.offer(new double[]{newDist, nodeIndex.getOrDefault(edge.target, 0)});
                }
            }
        }

        return new DijkstraResult(distances, previousNodes);
    }

    /**
     * Find optimal taxis using Dijkstra's algorithm.
     * Returns taxis sorted by graph score (combining distance and price).
     */
    public static List<Taxi> findOptimalTaxis(double userLat, double userLng, List<Taxi> taxis) {
        TaxiGraph graph = buildGraph(userLat, userLng, taxis);
        DijkstraResult result = graph.dijkstra("USER");

        for (Taxi taxi : taxis) {
            String taxiNode = "TAXI_" + taxi.getId();
            double graphDist = result.distances.getOrDefault(taxiNode, Double.MAX_VALUE);
            taxi.setGraphScore(graphDist);

            // Calculate actual distance and estimated fare
            double actualDistance = haversineDistance(userLat, userLng, taxi.getLatitude(), taxi.getLongitude());
            taxi.setDistanceFromUser(Math.round(actualDistance * 100.0) / 100.0);
            taxi.setEstimatedFare(Math.round(actualDistance * taxi.getPricePerKm() * 100.0) / 100.0);
        }

        // Sort by graph score (Dijkstra's optimal path cost)
        taxis.sort(Comparator.comparingDouble(Taxi::getGraphScore));
        return taxis;
    }

    /**
     * Haversine formula for calculating distance between two lat/lng points in km.
     */
    public static double haversineDistance(double lat1, double lon1, double lat2, double lon2) {
        final double R = 6371; // Earth's radius in km
        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);
        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(dLon / 2) * Math.sin(dLon / 2);
        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    }
}
