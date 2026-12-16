using System;
using System.Runtime.InteropServices;

internal static class HomeRouting
{
    private const string Operation = "http://tizen.org/appcontrol/operation/main";
    private const string Library = "/usr/lib/libcapi-appfw-app-operation-tv.so.0";
    private const string Stock = "com.samsung.tv.csfs";
    private const string CmsStock = "WykOS4t4F0.cmsWebApp";
    private const string Custom = "TvHomeLnch.Home";

    private static bool KnownTarget(string app) { return app == Stock || app == CmsStock || app == Custom; }
    private static bool KnownStock(string app) { return app == Stock || app == CmsStock; }

    private static string Current()
    {
        IntPtr value;
        int result = app_operation_get_current_app(Operation, out value);
        if (result != 0 || value == IntPtr.Zero)
            throw new InvalidOperationException("Read Home assignment failed: " + result);
        try { return Marshal.PtrToStringAnsi(value); }
        finally { free(value); }
    }

    public static int Main(string[] args)
    {
        try
        {
            if (args.Length != 0 &&
                (args.Length != 3 || args[0] != "set" || !KnownTarget(args[2]) ||
                 (args[1] != "auto" && !KnownTarget(args[1]))))
                throw new ArgumentException("Usage: HomeRouting [set <expected-current|auto> <target>]; only known launchers and TV Home are allowed.");
            // The active TV owner's preferences live under UID 5001, not UID 0.
            if (setgroups(UIntPtr.Zero, IntPtr.Zero) != 0 || setgid(100) != 0 || setuid(5001) != 0)
                throw new InvalidOperationException("Cannot switch to the TV owner.");
            string before = Current();
            Console.WriteLine("uid=" + getuid() + " home=" + before);
            if (args.Length == 0) return 0;
            string expected = args[1];
            if (expected == "auto")
            {
                if (!KnownStock(before))
                    throw new InvalidOperationException("Refusing to overwrite unknown Home assignment " + before);
                expected = before;
            }
            if (before != expected)
                throw new InvalidOperationException("Home changed since the backup; refusing to overwrite " + before);
            if (before == args[2]) return 0;
            try
            {
                int result = app_operation_set_current_app(Operation, args[2]);
                if (result != 0)
                    throw new InvalidOperationException("Set Home assignment failed: " + result);
                string after = Current();
                if (after != args[2])
                    throw new InvalidOperationException("Home read-back mismatch: " + after);
                Console.WriteLine("verified home=" + after);
            }
            catch (Exception error)
            {
                int restored = app_operation_set_current_app(Operation, before);
                string actual = Current();
                Console.Error.WriteLine("Rollback result=" + restored + " home=" + actual);
                if (actual != before)
                    throw new InvalidOperationException(error.Message + "; rollback could not restore " + before);
                throw;
            }
            return 0;
        }
        catch (Exception error)
        {
            Console.Error.WriteLine(error.Message);
            return 1;
        }
    }

    [DllImport(Library)] private static extern int app_operation_get_current_app(string operation, out IntPtr app);
    [DllImport(Library)] private static extern int app_operation_set_current_app(string operation, string app);
    [DllImport("libc")] private static extern void free(IntPtr value);
    [DllImport("libc")] private static extern int setuid(uint uid);
    [DllImport("libc")] private static extern int setgid(uint gid);
    [DllImport("libc")] private static extern int setgroups(UIntPtr count, IntPtr groups);
    [DllImport("libc")] private static extern uint getuid();
}
