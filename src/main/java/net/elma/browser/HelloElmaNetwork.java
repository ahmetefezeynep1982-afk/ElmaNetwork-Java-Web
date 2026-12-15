package net.elma.browser;

/**
 * First browser-compilation smoke test for ElmaNetwork.
 * This is a tiny Java program compiled to JavaScript by TeaVM;
 * it is not the Minecraft client or a full Java 21 virtual machine.
 */
public final class HelloElmaNetwork {
    private HelloElmaNetwork() {}

    public static void main(String[] args) {
        System.out.println("Hello ElmaNetwork!");
        System.out.println("TeaVM Java-to-JavaScript smoke test passed.");
        System.out.println("Next milestone: evaluate a compatible browser JVM/runtime.");
    }
}
