## Next Features
Includes: routing, views, rendering root, isolated DOM elements like modals/drawers/toasts

App should use provider patterns, non-framework components that manage routes/UI interactions so that both React and Angular components can access and change the routes, etc and the data loading stays in sync

These are important because it is about using a consistent state and app framework to display the multiple sub-app/components.

There should be a communication path between the apps and it probably needs to be based on RXJS. RXJS/observables are a nice primitive for this and is what the existing angular app heavily uses.